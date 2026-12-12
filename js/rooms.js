// The Prologue's four everyday rooms: Wren's bedroom, Mr. Delgado's classroom, the Maple Street gym,
// and the Ashby kitchen. Everything is built and painted in code. Each room is a Group with its own lights,
// plus named "spots" (where people stand or sit) and camera "shots".
import * as THREE from 'three';
import * as TX from './tex.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o));
function mesh(parent, geo, mat, x = 0, y = 0, z = 0, ry = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
const box = (p, w, h, d, mat, x, y, z, ry = 0) => mesh(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
const cyl = (p, r0, r1, h, mat, x, y, z, seg = 20) => mesh(p, new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z);
function paint(w, h, fn, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
function speckle(x, w, h, a = 0.05, n = 4000) { for (let k = 0; k < n; k++) { x.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; x.fillRect(rnd() * w, rnd() * h, 2, 2); } }

// a painted plane (sign, poster, board) facing +z
function sign(p, w, h, tex, x, y, z, ry = 0, emissive = 0) {
  const m = mesh(p, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: emissive ? 0xffffff : 0, emissiveMap: emissive ? tex : null, emissiveIntensity: emissive }), x, y, z, ry); m.castShadow = false; return m;
}
// walls, floor and ceiling of a W x D x H room centred on the origin
function shell(g, W, D, H, o) {
  const f = mesh(g, new THREE.PlaneGeometry(W, D), o.floor); f.rotation.x = -Math.PI / 2; f.castShadow = false;
  const c = mesh(g, new THREE.PlaneGeometry(W, D), o.ceil || std('#f4f0e8')); c.rotation.x = Math.PI / 2; c.position.y = H; c.castShadow = false;
  const walls = [[W, 0, -D / 2, 0], [W, 0, D / 2, Math.PI], [D, -W / 2, 0, Math.PI / 2], [D, W / 2, 0, -Math.PI / 2]];
  walls.forEach(([w, x, z, ry]) => { const m = mesh(g, new THREE.PlaneGeometry(w, H), o.wall, x, H / 2, z, ry); m.castShadow = false;
    const b = box(g, w, 0.12, 0.03, o.trim || std('#f6f2ea'), x, 0.06, z, ry); b.translateZ(0.015); });
}
// a bright window: sky picture, frame and sill, on the wall facing +z at (x, y, z)
function windowOn(g, w, h, sky, x, y, z, ry = 0, frame = '#f6f2ea') {
  const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sky, toneMapped: true })); glass.position.z = 0.005; grp.add(glass);
  const fm = std(frame, { roughness: 0.5 });
  [[w + 0.12, 0.07, 0, h / 2], [w + 0.12, 0.07, 0, -h / 2], [0.07, h, -w / 2, 0], [0.07, h, w / 2, 0], [0.04, h, 0, 0], [w, 0.04, 0, 0]].forEach(([a, b, px, py]) => box(grp, a, b, 0.06, fm, px, py, 0.03));
  box(grp, w + 0.2, 0.05, 0.2, fm, 0, -h / 2 - 0.03, 0.09);
  return grp;
}
function skyTex(top, bottom, o = {}) {
  return paint(256, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bottom); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    if (o.sun) { const s = x.createRadialGradient(o.sun[0], o.sun[1], 2, o.sun[0], o.sun[1], 60); s.addColorStop(0, 'rgba(255,250,220,1)'); s.addColorStop(0.3, 'rgba(255,230,170,.6)'); s.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); }
    for (let k = 0; k < (o.clouds ?? 5); k++) { const cx = rnd() * w, cy = 40 + rnd() * 110; x.fillStyle = o.cloud || 'rgba(255,255,255,.85)'; for (let j = 0; j < 6; j++) { x.beginPath(); x.ellipse(cx + j * 12 - 30, cy + Math.sin(j) * 5, 18 + rnd() * 10, 10 + rnd() * 6, 0, 0, 7); x.fill(); } }
    if (o.hills) { x.fillStyle = o.hills; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, h - 50 - Math.sin(i / 40) * 14 - Math.sin(i / 17) * 6); x.lineTo(w, h); x.fill();
      x.fillStyle = o.trees || '#2f5a32'; for (let i = 0; i < 14; i++) { const tx = rnd() * w; x.beginPath(); x.arc(tx, h - 52 - rnd() * 10, 10 + rnd() * 10, 0, 7); x.fill(); } }
    if (o.stars) { x.fillStyle = '#fff'; for (let k = 0; k < 60; k++) x.fillRect(rnd() * w, rnd() * h * 0.6, 1.5, 1.5); }
    if (o.houses) { for (let i = 0; i < 6; i++) { const hx = i * 46 + rnd() * 10, hh = 40 + rnd() * 30; x.fillStyle = '#2a2236'; x.fillRect(hx, h - hh, 38, hh); x.beginPath(); x.moveTo(hx - 4, h - hh); x.lineTo(hx + 19, h - hh - 20); x.lineTo(hx + 42, h - hh); x.fill(); x.fillStyle = '#ffcf6a'; if (rnd() < 0.8) x.fillRect(hx + 8, h - hh + 12, 8, 10); if (rnd() < 0.6) x.fillRect(hx + 22, h - hh + 12, 8, 10); } }
  });
}
function wallpaper(base, fn, rep) { return std('#ffffff', { map: paint(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); speckle(x, w, h, 0.03, 2500); fn && fn(x, w, h); }, rep), roughness: 0.92 }); }
function books(g, x0, y, z, width, ry = 0, seed = 1) { // a row of colourful book spines
  const cols = ['#8e1b22', '#1f4d2b', '#3b2370', '#0f5b63', '#c98a2a', '#6a3a1a', '#2a4a8a', '#a84a6a', '#5a6a3a', '#d9c8a0']; let x = 0, k = seed;
  const grp = new THREE.Group(); grp.position.set(x0, y, z); grp.rotation.y = ry; g.add(grp);
  while (x < width - 0.05) { const t = 0.025 + rnd() * 0.035, h = 0.18 + rnd() * 0.1; box(grp, t, h, 0.16, std(cols[k++ % cols.length], { roughness: 0.7 }), x + t / 2, h / 2, 0); x += t + 0.003; }
  return grp;
}
function lamp(g, x, y, z, col = 0xffd9a0, power = 3, dist = 6, shade = '#f2e2c0', glow = 0.6) {
  const L = new THREE.PointLight(col, power, dist, 1.6); L.position.set(x, y, z); g.add(L);
  const s = mesh(g, new THREE.CylinderGeometry(0.1, 0.16, 0.16, 20, 1, true), std(shade, { emissive: col, emissiveIntensity: glow, side: THREE.DoubleSide }), x, y + 0.04, z); s.castShadow = false;
  return L;
}
function chair(g, x, z, ry, seat = 0.36, col = '#8a5a2a', wd = 0.4) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); const m = std(col, { roughness: 0.6 });
  box(c, wd, 0.04, wd, m, 0, seat, 0); box(c, wd, 0.42, 0.04, m, 0, seat + 0.23, -wd / 2 + 0.02);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(c, 0.035, seat, 0.035, m, a * (wd / 2 - 0.03), seat / 2, b * (wd / 2 - 0.03));
  return c;
}
function lights(g, o) {
  g.add(new THREE.HemisphereLight(o.sky || 0xfff4e6, o.ground || 0x6a5a4a, o.hemi ?? 1.2));
  const sun = new THREE.DirectionalLight(o.sunCol || 0xffe6c0, o.sun ?? 2.4); sun.position.set(...o.sunAt); sun.target.position.set(...(o.sunTo || [0, 0, 0])); g.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const s = sun.shadow.camera; s.left = s.bottom = -(o.span || 6); s.right = s.top = o.span || 6; s.near = 0.5; s.far = 40; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  return sun;
}

// ============================================================== 1. Wren's bedroom (Saturday morning)
function bedroom() {
  const g = new THREE.Group(), W = 4.6, D = 4.8, H = 2.7;
  const floor = std('#ffffff', TX.wood({ color: '#9a6a3e', planks: 6, repeat: [3, 3], seed: 21 }));
  const wall = wallpaper('#d8d0ec', (x, w, h) => { x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const cx = i * 44 + (j % 2) * 22 + 10, cy = j * 44 + 12; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 2.5 : 6; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.fill(); } }, [5, 3]);
  shell(g, W, D, H, { floor, wall });
  lights(g, { sunAt: [1.2, 4, -6], sunTo: [-0.5, 0, 0.5], sun: 2.2, hemi: 1.1, span: 4 });
  windowOn(g, 1.2, 1.25, skyTex('#7ab8f0', '#e8f4ff', { sun: [190, 60], hills: '#7aa860', trees: '#3a6a3a' }), 0.7, 1.55, -D / 2);
  // curtains
  for (const s of [-1, 1]) { const c = mesh(g, new THREE.BoxGeometry(0.32, 1.7, 0.05), std('#e8a0a8', { roughness: 0.95 }), 0.7 + s * 0.78, 1.45, -D / 2 + 0.08); c.scale.x = 1; }
  box(g, 2.0, 0.03, 0.03, std('#d0b070', { metalness: 0.8, roughness: 0.3 }), 0.7, 2.32, -D / 2 + 0.1);
  // fairy lights along the top of the back wall (they glow with the bloom)
  const fl = new THREE.Group(); g.add(fl); const bulbC = [0xffd27a, 0xff9ab0, 0x9ad8ff, 0xc8a8ff];
  for (let k = 0; k < 22; k++) { const x = -2.1 + k * 0.2, y = 2.45 - Math.sin((k % 11) / 10 * Math.PI) * 0.12; const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: bulbC[k % 4] })); b.position.set(x, y, -D / 2 + 0.05); fl.add(b); }
  // bed with a patchwork quilt (headboard on the back wall, left side)
  const bed = new THREE.Group(); bed.position.set(-1.25, 0, -1.4); g.add(bed);
  const bw = std('#f2ece0', { roughness: 0.6 });
  box(bed, 1.1, 0.3, 2.0, bw, 0, 0.17, 0); box(bed, 1.16, 0.9, 0.08, bw, 0, 0.55, -1.0); box(bed, 1.16, 0.45, 0.06, bw, 0, 0.32, 1.0);
  const quilt = paint(256, 256, (x, w, h) => { const cs = ['#f2c94c', '#e07a8a', '#7ac0d8', '#9a7ad8', '#f6efe2', '#8ac07a']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = cs[(i * 3 + j * 5) % cs.length]; x.fillRect(i * 32, j * 32, 32, 32); x.strokeStyle = 'rgba(255,255,255,.6)'; x.setLineDash([3, 3]); x.strokeRect(i * 32 + 3, j * 32 + 3, 26, 26); } });
  box(bed, 1.06, 0.18, 1.9, std('#ffffff', { roughness: 0.95 }), 0, 0.39, 0.03);
  const q = box(bed, 1.14, 0.06, 1.5, std('#ffffff', { map: quilt, roughness: 0.95 }), 0, 0.5, 0.25); q.userData.top = 0.53;
  mesh(bed, new THREE.CapsuleGeometry(0.11, 0.5, 4, 12), std('#fff8f0'), 0, 0.56, -0.75).rotation.z = Math.PI / 2;
  // nightstand + lamp + an enormous dictionary
  box(g, 0.45, 0.5, 0.4, std('#c89a6a'), -2.0, 0.25, -2.05); lamp(g, -2.0, 0.78, -2.1, 0xffd9a0, 0.35, 2.5, '#f2e2c0', 0.15);
  cyl(g, 0.02, 0.05, 0.25, std('#d0b070', { metalness: 0.8, roughness: 0.3 }), -2.0, 0.62, -2.1);
  // desk under the window with word cards and a pencil cup
  box(g, 1.3, 0.05, 0.55, std('#e8d8b8', { roughness: 0.5 }), 0.75, 0.66, -2.05); for (const s of [-1, 1]) box(g, 0.05, 0.66, 0.5, std('#e8d8b8'), 0.75 + s * 0.6, 0.33, -2.05);
  const dict = box(g, 0.32, 0.12, 0.24, std('#6a1a22', { roughness: 0.5 }), 0.3, 0.75, -2.0, 0.2);
  sign(dict, 0.2, 0.08, paint(128, 48, (x) => { x.fillStyle = '#6a1a22'; x.fillRect(0, 0, 128, 48); x.fillStyle = '#e8c46a'; x.font = '700 15px Georgia'; x.textAlign = 'center'; x.fillText('DICTIONARY', 64, 22); x.font = '10px Georgia'; x.fillText('Unabridged', 64, 38); }), 0, 0, 0.121);
  for (let k = 0; k < 6; k++) { const c = box(g, 0.12, 0.004, 0.08, std('#fffdf6'), 0.85 + (k % 3) * 0.14, 0.69 + Math.floor(k / 3) * 0.004, -2.1 + Math.floor(k / 3) * 0.1, (rnd() - 0.5) * 0.4); c.castShadow = false; }
  cyl(g, 0.045, 0.04, 0.12, std('#3b2370'), 1.25, 0.75, -2.15); for (let k = 0; k < 3; k++) { const p = cyl(g, 0.006, 0.006, 0.2, std(['#f2c42a', '#e07a8a', '#7ac0d8'][k]), 1.23 + k * 0.02, 0.85, -2.15, 6); p.rotation.z = (k - 1) * 0.2; }
  chair(g, 0.75, -1.55, Math.PI, 0.42, '#e8d8b8');
  // bookshelf on the right wall
  const sh = new THREE.Group(); sh.position.set(W / 2 - 0.2, 0, -0.2); sh.rotation.y = -Math.PI / 2; g.add(sh); const shm = std('#f2ece0', { roughness: 0.6 });
  box(sh, 1.2, 1.9, 0.34, shm, 0, 0.95, -0.02).material = shm; for (let k = 0; k < 5; k++) { box(sh, 1.16, 0.03, 0.32, std('#e2d8c4'), 0, 0.1 + k * 0.42, 0.02); books(sh, -0.55, 0.12 + k * 0.42, 0.04, 1.1, 0, k * 3); }
  sh.children[0].scale.z = 0.3; sh.children[0].position.z = -0.14;
  // poster and a countdown calendar
  sign(g, 0.7, 0.95, paint(256, 348, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2370'); gr.addColorStop(1, '#1a1030'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8c46a'; x.textAlign = 'center'; x.font = '700 26px Georgia'; x.fillText('DISTRICT', w / 2, 60); x.fillText('SPELLING BEE', w / 2, 92); x.font = 'italic 18px Georgia'; x.fillStyle = '#f4ead2'; x.fillText('Saturday, March 6', w / 2, 126);
    x.font = '120px Georgia'; x.fillText('🐝', w / 2, 270); x.font = '15px Georgia'; x.fillText('Maple Street Elementary', w / 2, 320); }), -0.7, 1.75, -D / 2 + 0.01);
  sign(g, 0.5, 0.5, paint(200, 200, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8303a'; x.fillRect(0, 0, w, 40); x.fillStyle = '#fff'; x.font = '700 22px Georgia'; x.textAlign = 'center'; x.fillText('FEBRUARY', w / 2, 28);
    x.fillStyle = '#3a3a3a'; x.font = '14px Georgia'; for (let d = 1; d <= 28; d++) { const cx = 16 + ((d - 1) % 7) * 28, cy = 62 + Math.floor((d - 1) / 7) * 34; x.fillText(d, cx, cy); if (d < 27) { x.strokeStyle = '#c8303a'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 8, cy - 12); x.lineTo(cx + 8, cy + 4); x.moveTo(cx + 8, cy - 12); x.lineTo(cx - 8, cy + 4); x.stroke(); } } }), -W / 2 + 0.01, 1.6, -0.8, Math.PI / 2);
  // round rug
  const rug = mesh(g, new THREE.CircleGeometry(1.1, 48), std('#ffffff', { map: paint(256, 256, (x, w, h) => { for (let r = 128; r > 0; r -= 16) { x.fillStyle = ['#7a6ac0', '#f2c94c', '#f6efe2', '#e07a8a'][(r / 16) % 4]; x.beginPath(); x.arc(128, 128, r, 0, 7); x.fill(); } speckle(x, w, h, 0.06, 3000); }), roughness: 1 }), 0.25, 0.005, 0.2); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  // door (Mom comes in here)
  const door = new THREE.Group(); door.position.set(-W / 2 + 0.02, 0, 1.3); door.rotation.y = Math.PI / 2; g.add(door);
  // hinged at its left edge so it swings into the room; a dim hallway shows behind it when it opens
  const hinge = new THREE.Group(); hinge.position.set(-0.475, 0, 0.01); door.add(hinge);
  box(hinge, 0.95, 2.1, 0.05, std('#f6f2ea', { roughness: 0.5 }), 0.475, 1.05, 0.02); cyl(hinge, 0.03, 0.03, 0.06, std('#d0b070', { metalness: 0.9, roughness: 0.3 }), 0.825, 1.0, 0.06).rotation.x = Math.PI / 2;
  const hallway = mesh(door, new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ color: 0x4a3a30 }), 0, 1.05, 0.004); hallway.castShadow = false;
  for (const s of [-1, 1]) box(door, 0.06, 2.16, 0.05, std('#e8e0d0'), s * 0.505, 1.08, 0.02); box(door, 1.07, 0.06, 0.05, std('#e8e0d0'), 0, 2.13, 0.02);
  const doorCtl = { open(k) { hinge.rotation.y = -1.5 * k; } };
  // ceiling light
  cyl(g, 0.25, 0.18, 0.1, std('#fff8e8', { emissive: 0xfff0d0, emissiveIntensity: 0.8 }), 0, H - 0.06, 0); const cl = new THREE.PointLight(0xfff0d8, 2.2, 8, 1.4); cl.position.set(0, H - 0.3, 0); g.add(cl);
  return {
    g, H, door: doorCtl, spots: { wren: [0.25, 0, 0.15, 0], bed: [-1.25, 0.53, -1.25], door: [-W / 2 + 0.55, 0, 1.3, Math.PI / 2] },
    shots: { open: [[1.6, 1.55, 2.4], [-0.5, 1.0, -0.8]], spell: [[0.7, 1.25, 2.3], [-0.2, 1.05, -0.4]], cat: [[0.6, 1.1, 1.6], [-1.2, 0.8, -1.2]], ceiling: [[0.8, 0.9, 2.2], [-0.4, 2.1, -0.6]], door: [[1.2, 1.35, 1.9], [-1.4, 1.1, 0.6]] },
  };
}

// ============================================================== 2. Mr. Delgado's third-grade classroom
function classroom() {
  const g = new THREE.Group(), W = 9.4, D = 8.4, H = 3.1;
  const floor = std('#ffffff', { map: paint(256, 256, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e8e2d2' : '#d8cfb8'; x.fillRect(i * 64, j * 64, 64, 64); } speckle(x, w, h, 0.05, 5000); }, [8, 7]), roughness: 0.45 });
  const wall = wallpaper('#f2e6b8', null, [4, 2]);
  shell(g, W, D, H, { floor, wall, ceil: std('#ffffff', { map: paint(128, 128, (x, w, h) => { x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, w, h); speckle(x, w, h, 0.08, 1500); x.strokeStyle = '#c8c4b8'; x.lineWidth = 2; x.strokeRect(0, 0, w, h); }, [8, 7]) }) });
  lights(g, { sunAt: [-9, 5, 1], sunTo: [1, 0, 0], sun: 2.0, hemi: 1.3, span: 7 });
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { box(g, 1.2, 0.04, 0.3, std('#ffffff', { emissive: 0xfffbf0, emissiveIntensity: 1.2 }), x, H - 0.03, z).castShadow = false; }
  const fill = new THREE.PointLight(0xfff6e8, 3, 14, 1.2); fill.position.set(0, H - 0.4, 0); g.add(fill);
  // whiteboard
  const wb = paint(1024, 400, (x, w, h) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.03)'; for (let k = 0; k < 30; k++) x.fillRect(rnd() * w, rnd() * h, 120, 3);
    x.fillStyle = '#2a4a9a'; x.font = '700 58px "Comic Sans MS", "Chalkboard SE", sans-serif'; x.textAlign = 'center'; x.fillText('Spelling Bee Practice!', w / 2, 90);
    x.fillStyle = '#c8303a'; x.font = '40px "Chalkboard SE", sans-serif'; x.fillText('Say it. Spell it. Say it again.', w / 2, 160);
    x.fillStyle = '#2a7a4a'; x.textAlign = 'left'; x.font = '34px "Chalkboard SE", sans-serif'; x.fillText('Today: Wren vs. the Dictionary', 60, 250); x.fillText('Reminder: NO hats in class (Gus!)', 60, 310);
    x.fillStyle = '#7a4aa8'; x.textAlign = 'right'; x.fillText('Mr. D', w - 60, 370); });
  box(g, 4.6, 1.55, 0.04, std('#b8bcc4', { metalness: 0.6, roughness: 0.3 }), 0, 1.75, -D / 2 + 0.02);
  sign(g, 4.5, 1.45, wb, 0, 1.75, -D / 2 + 0.045).material.roughness = 0.25;
  box(g, 4.4, 0.04, 0.08, std('#a8acb4', { metalness: 0.6, roughness: 0.3 }), 0, 0.98, -D / 2 + 0.07);
  // alphabet banner above the board
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let k = 0; k < 26; k++) { const c = ['#e07a8a', '#f2c94c', '#7ac0d8', '#8ac07a', '#b89ae0'][k % 5];
    sign(g, 0.3, 0.3, paint(64, 64, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 40px Georgia'; x.textAlign = 'center'; x.fillText(abc[k] + abc[k].toLowerCase(), 32, 46); }), -4.2 + k * 0.336, 2.82, -D / 2 + 0.03); }
  // windows on the left wall
  const sky = skyTex('#6aa8e8', '#dff0ff', { sun: [60, 50], hills: '#88b070', trees: '#3a6a3a' });
  for (const z of [-2.4, 0, 2.4]) windowOn(g, 1.6, 1.5, sky, -W / 2 + 0.01, 1.75, z, Math.PI / 2);
  // door on the right wall, open onto a dim hallway
  const dw = new THREE.Group(); dw.position.set(W / 2 - 0.01, 0, 2.6); dw.rotation.y = -Math.PI / 2; g.add(dw);
  const hall = mesh(dw, new THREE.PlaneGeometry(1.0, 2.15), new THREE.MeshBasicMaterial({ color: 0x2a2834 }), 0, 1.075, 0.005); hall.castShadow = false;
  box(dw, 1.15, 0.08, 0.1, std('#8a5a2a'), 0, 2.18, 0.03); for (const s of [-1, 1]) box(dw, 0.08, 2.2, 0.1, std('#8a5a2a'), s * 0.54, 1.1, 0.03);
  const leaf = box(dw, 0.95, 2.1, 0.05, std('#a86a3a', { roughness: 0.5 }), -0.97, 1.05, 0.5, 0); leaf.rotation.y = -1.3;
  // teacher's desk with a globe and an apple
  box(g, 1.6, 0.06, 0.8, std('#8a5a2a', { roughness: 0.5 }), 3.0, 0.76, -2.7); box(g, 1.5, 0.7, 0.05, std('#7a4a22'), 3.0, 0.4, -2.35); for (const s of [-1, 1]) box(g, 0.06, 0.74, 0.7, std('#7a4a22'), 3.0 + s * 0.76, 0.37, -2.7);
  mesh(g, new THREE.SphereGeometry(0.15, 24, 16), std('#ffffff', { map: paint(256, 128, (x, w, h) => { x.fillStyle = '#3a7ac0'; x.fillRect(0, 0, w, h); x.fillStyle = '#7ab06a'; for (let k = 0; k < 18; k++) { x.beginPath(); x.ellipse(rnd() * w, 20 + rnd() * 88, 10 + rnd() * 24, 6 + rnd() * 16, rnd(), 0, 7); x.fill(); } }), roughness: 0.4 }), 3.5, 1.06, -2.8);
  cyl(g, 0.015, 0.06, 0.12, std('#c8a050', { metalness: 0.8, roughness: 0.3 }), 3.5, 0.85, -2.8);
  mesh(g, new THREE.SphereGeometry(0.05, 16, 12), std('#c8202a', { roughness: 0.3 }), 2.6, 0.84, -2.6);
  books(g, 2.4, 0.79, -2.95, 0.4, 0, 4);
  // student desks: 4 columns x 3 rows, facing the board
  const desks = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = -3.0 + c * 2.0, z = -0.7 + r * 1.9, d = new THREE.Group(); d.position.set(x, 0, z); g.add(d);
    box(d, 0.75, 0.04, 0.5, std('#e8d4a8', { roughness: 0.4 }), 0, 0.6, -0.42); box(d, 0.7, 0.14, 0.44, std('#9aa0a8', { metalness: 0.5, roughness: 0.4 }), 0, 0.51, -0.42);
    for (const s of [-1, 1]) box(d, 0.03, 0.6, 0.03, std('#7a8088', { metalness: 0.6 }), s * 0.33, 0.3, -0.42);
    chair(d, 0, 0.0, Math.PI, 0.36, ['#2a6ac0', '#e07a2a', '#2a9a5a', '#c8303a'][(r + c) % 4], 0.38);
    const pc = box(d, 0.16, 0.004, 0.22, std('#fffdf6'), 0.12, 0.623, -0.42, 0.3); pc.castShadow = false;
    desks.push({ x, z, r, c });
  }
  // cubbies and a reading rug at the back
  const cub = new THREE.Group(); cub.position.set(0, 0, D / 2 - 0.25); cub.rotation.y = Math.PI; g.add(cub);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { box(cub, 0.48, 0.42, 0.4, std('#e8d4a8'), -1.75 + i * 0.5, 0.25 + j * 0.45, 0); box(cub, 0.4, 0.3, 0.02, std(['#c8303a', '#2a6ac0', '#f2c94c', '#2a9a5a'][(i + j) % 4]), -1.75 + i * 0.5, 0.25 + j * 0.45, -0.19); }
  sign(g, 1.6, 0.6, paint(400, 150, (x, w, h) => { x.fillStyle = '#fff7d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8303a'; x.font = '700 40px Georgia'; x.textAlign = 'center'; x.fillText('Words are', w / 2, 60); x.fillStyle = '#2a6ac0'; x.fillText('magic!', w / 2, 115); }), -3.2, 2.0, D / 2 - 0.01, Math.PI);
  return {
    g, H, desks, spots: { wren: [0.0, 0, -2.75, 0], teacher: [2.1, 0, -3.0, -0.7], gusDesk: desks[1], door: [W / 2 - 0.4, 0, 2.6] },
    shots: { open: [[3.6, 2.1, 3.6], [-0.6, 1.0, -1.8]], spell: [[1.3, 1.3, -0.4], [-0.25, 1.05, -2.9]], gus: [[-0.2, 1.3, -2.3], [-1.0, 1.0, -0.7]], room: [[-3.2, 2.2, 3.6], [1.6, 0.6, -0.4]], door: [[0.2, 1.6, 0.6], [4.4, 0.3, 2.6]], teacher: [[0.6, 1.5, -0.8], [2.1, 1.5, -3.0]] },
  };
}

// ============================================================== 3. The Maple Street gym (bee practice)
function gym() {
  const g = new THREE.Group(), W = 18, D = 14, H = 7;
  const fw = TX.wood({ color: '#c89a5a', planks: 10, repeat: [6, 4], seed: 5 });
  const floor = std('#ffffff', Object.assign(fw, { roughness: 0.35 }));
  const wall = std('#ffffff', { map: paint(256, 256, (x, w, h) => { x.fillStyle = '#e6e2d8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8c2b4'; x.lineWidth = 3; for (let j = 0; j < 8; j++) { x.beginPath(); x.moveTo(0, j * 32); x.lineTo(w, j * 32); x.stroke(); for (let i = 0; i < 4; i++) { const xx = i * 64 + (j % 2) * 32; x.beginPath(); x.moveTo(xx, j * 32); x.lineTo(xx, j * 32 + 32); x.stroke(); } } speckle(x, w, h, 0.05, 3000);
    x.fillStyle = '#1f4d8a'; x.fillRect(0, h - 40, w, 40); }, [9, 3]), roughness: 0.9 });
  shell(g, W, D, H, { floor, wall, ceil: std('#d8d8d8', { roughness: 0.9 }) });
  lights(g, { sunAt: [3, 12, 6], sunTo: [0, 0, -2], sun: 1.6, hemi: 1.5, span: 10 });
  for (const [x, z] of [[-5, -3], [0, -3], [5, -3], [-5, 3], [0, 3], [5, 3]]) { cyl(g, 0.3, 0.45, 0.25, std('#fff', { emissive: 0xfff8e8, emissiveIntensity: 1.4 }), x, H - 0.2, z).castShadow = false; }
  const pl = new THREE.PointLight(0xfff4e0, 6, 24, 1.1); pl.position.set(0, H - 1, 0); g.add(pl);
  // court lines
  const lines = mesh(g, new THREE.PlaneGeometry(W - 1, D - 1), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.35, map: paint(1024, 800, (x, w, h) => { x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.beginPath(); x.moveTo(w / 2, 10); x.lineTo(w / 2, h - 10); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 90, 0, 7); x.stroke();
    x.fillStyle = 'rgba(31,77,138,.85)'; x.beginPath(); x.arc(w / 2, h / 2, 86, 0, 7); x.fill(); x.fillStyle = '#f2c94c'; x.font = '700 64px Georgia'; x.textAlign = 'center'; x.fillText('MS', w / 2, h / 2 + 22);
    for (const s of [0, 1]) { x.strokeRect(s ? w - 200 : 10, h / 2 - 120, 190, 240); } }) }), 0, 0.006, 0); lines.rotation.x = -Math.PI / 2; lines.castShadow = false;
  // bleachers on the back wall (a group, so they can float)
  const bleach = new THREE.Group(); bleach.position.set(0, 0, -D / 2 + 1.6); g.add(bleach);
  const bm = std('#b8854a', { roughness: 0.5 }), steel = std('#8a9098', { metalness: 0.7, roughness: 0.35 });
  for (let k = 0; k < 4; k++) { box(bleach, 11, 0.07, 0.5, bm, 0, 0.42 + k * 0.42, 1.1 - k * 0.72); box(bleach, 11, 0.42 + k * 0.42, 0.04, steel, 0, (0.42 + k * 0.42) / 2, 1.33 - k * 0.72); }
  for (const x of [-5.4, -1.8, 1.8, 5.4]) box(bleach, 0.06, 1.8, 2.6, steel, x, 0.9, 0.1);
  // banner + hoops
  sign(g, 8, 1.3, paint(1024, 166, (x, w, h) => { x.fillStyle = '#1f4d8a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2c94c'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#f2c94c'; x.font = '700 68px Georgia'; x.textAlign = 'center'; x.fillText('MAPLE STREET SPELLERS', w / 2, 106); }), 0, 4.6, -D / 2 + 0.02);
  for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * (W / 2 - 0.05), 0, 0); hp.rotation.y = -s * Math.PI / 2; g.add(hp);
    box(hp, 1.8, 1.1, 0.04, std('#ffffff', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 3.6, 1.0); const rim = mesh(hp, new THREE.TorusGeometry(0.23, 0.015, 8, 24), std('#e05a1a', { metalness: 0.6 }), 0, 3.05, 1.3); rim.rotation.x = Math.PI / 2; box(hp, 0.1, 0.1, 1.0, steel, 0, 3.6, 0.5); }
  // judges' table, a bell, the microphone
  const jt = new THREE.Group(); jt.position.set(4.2, 0, -0.6); jt.rotation.y = -Math.PI / 2; g.add(jt);
  box(jt, 2.4, 0.05, 0.8, std('#e8e2d8'), 0, 0.74, 0); box(jt, 2.4, 0.7, 0.02, std('#1f4d8a', { roughness: 0.9 }), 0, 0.4, 0.4);
  sign(jt, 2.2, 0.5, paint(512, 116, (x, w, h) => { x.fillStyle = '#1f4d8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 50px Georgia'; x.textAlign = 'center'; x.fillText('JUDGES', w / 2, 76); }), 0, 0.5, 0.415);
  const bell = mesh(jt, new THREE.SphereGeometry(0.07, 20, 10, 0, 7, 0, Math.PI / 2), std('#d8b048', { metalness: 1, roughness: 0.2 }), -0.5, 0.77, 0); cyl(jt, 0.08, 0.08, 0.02, std('#3a2a1a'), -0.5, 0.77, 0);
  chair(jt, 0.4, -0.6, 0, 0.45, '#3a4a6a', 0.45);
  const mic = new THREE.Group(); mic.position.set(0.55, 0, -0.1); g.add(mic);
  cyl(mic, 0.16, 0.18, 0.03, steel, 0, 0.015, 0); cyl(mic, 0.012, 0.012, 1.15, steel, 0, 0.6, 0); const mh = mesh(mic, new THREE.CapsuleGeometry(0.03, 0.08, 4, 10), std('#2a2a2a', { roughness: 0.5 }), -0.05, 1.2, 0); mh.rotation.z = 1.1;
  return {
    g, H, bleach, spots: { wren: [0, 0, -0.1, Math.PI / 2], coach: [4.2, 0, 0.0, -Math.PI / 2], seats: [0, 1, 2, 3].map(k => ({ y: 0.42 + k * 0.42 + 0.035, z: 1.1 - k * 0.72 })) },
    shots: { open: [[-2.6, 2.6, 6.2], [1.0, 1.4, -2.6]], spell: [[-1.1, 1.35, 2.7], [0.6, 1.15, -1.4]], wide: [[0, 3.4, 8.5], [0, 2.4, -4.0]], coach: [[1.6, 1.6, 0.8], [4.2, 1.5, -0.2]] },
  };
}

// ============================================================== 4. The Ashby kitchen (dinner)
function kitchen() {
  const g = new THREE.Group(), W = 6.2, D = 5.6, H = 2.7;
  const floor = std('#ffffff', { map: paint(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e8dcc4' : '#a8503a'; x.fillRect(i * 32, j * 32, 32, 32); } speckle(x, w, h, 0.06, 5000); }, [5, 4]), roughness: 0.5 });
  const wall = wallpaper('#c8d8b8', (x, w, h) => { x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 10, h); }, [6, 2]);
  shell(g, W, D, H, { floor, wall });
  lights(g, { sunAt: [2, 4, -6], sunTo: [0, 0, 0], sun: 0.7, sunCol: 0xff9a6a, hemi: 0.55, sky: 0xffe0c0, ground: 0x4a3a3a, span: 5 });
  // pendant lamp over the table (the main warm light of the evening)
  const lampL = new THREE.PointLight(0xffc880, 9, 7, 1.3); lampL.position.set(0, 1.85, -0.3); lampL.castShadow = true; lampL.shadow.mapSize.set(512, 512); lampL.shadow.bias = -0.002; g.add(lampL);
  const shade = mesh(g, new THREE.ConeGeometry(0.28, 0.25, 28, 1, true), std('#2a5a4a', { side: THREE.DoubleSide, roughness: 0.5 }), 0, 2.0, -0.3); shade.castShadow = false;
  mesh(g, new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), 0, 1.9, -0.3); cyl(g, 0.006, 0.006, 0.6, std('#222'), 0, 2.4, -0.3, 6);
  // counters, sink window at dusk, oven, fridge covered in drawings
  const cm = std('#f2ece0', { roughness: 0.6 }), top = std('#3a3a40', { roughness: 0.3 });
  box(g, 4.2, 0.88, 0.62, cm, 0.6, 0.44, -D / 2 + 0.31); box(g, 4.26, 0.05, 0.66, top, 0.6, 0.905, -D / 2 + 0.33);
  for (let k = 0; k < 6; k++) { box(g, 0.66, 0.78, 0.02, std('#e2dccc', { roughness: 0.5 }), -1.15 + k * 0.7, 0.45, -D / 2 + 0.63); }
  for (let k = 0; k < 4; k++) box(g, 0.66, 0.7, 0.34, cm, -0.65 + k * 0.7 + (k > 1 ? 0.7 : 0), 2.0, -D / 2 + 0.17);
  windowOn(g, 1.2, 0.9, skyTex('#2a2a6a', '#ff9a6a', { clouds: 3, cloud: 'rgba(255,170,140,.7)', houses: true, stars: true }), 0.95, 1.65, -D / 2);
  box(g, 0.62, 0.62, 0.04, std('#2a2a2e', { roughness: 0.2, metalness: 0.4 }), 2.1, 0.45, -D / 2 + 0.64); box(g, 0.5, 0.025, 0.02, std('#c8c8c8', { metalness: 1, roughness: 0.2 }), 2.1, 0.8, -D / 2 + 0.67);
  const fr = new THREE.Group(); fr.position.set(-2.4, 0, -D / 2 + 0.4); g.add(fr); box(fr, 0.85, 1.9, 0.7, std('#e8f0f0', { roughness: 0.3 }), 0, 0.95, 0);
  const draw = (fn) => paint(128, 128, (x, w, h) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); fn(x); });
  sign(fr, 0.26, 0.26, draw(x => { x.fillStyle = '#f2c94c'; x.beginPath(); x.arc(64, 50, 26, 0, 7); x.fill(); x.fillStyle = '#2a9a5a'; x.fillRect(0, 100, 128, 28); x.fillStyle = '#c8303a'; x.font = '18px Georgia'; x.fillText('by Wren, 8', 18, 122); }), -0.15, 1.3, 0.355);
  sign(fr, 0.24, 0.3, draw(x => { x.fillStyle = '#3a3a3a'; x.font = '700 15px Georgia'; x.fillText('SPELLING BEE', 10, 26); x.font = '13px Georgia'; x.fillText('1st place:', 10, 56); x.fillText('Wren Ashby!!', 10, 76); x.fillStyle = '#e8c46a'; x.beginPath(); x.arc(64, 104, 14, 0, 7); x.fill(); }), 0.18, 1.1, 0.355);
  // table, chairs, plates and Dad's bread
  const wood = std('#ffffff', TX.wood({ color: '#8a5a32', planks: 3, seed: 8 }));
  box(g, 1.8, 0.06, 1.0, wood, 0, 0.74, -0.3); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.07, 0.72, 0.07, std('#6a4224'), a * 0.82, 0.36, -0.3 + b * 0.42);
  const seats = { wren: [-1.25, -0.3, Math.PI / 2], mom: [0, -1.12, 0], dad: [1.25, -0.3, -Math.PI / 2] };
  for (const k in seats) { const [x, z, ry] = seats[k]; const c = chair(g, x, z, ry, 0.47, '#6a4224', 0.44); if (k === 'wren') box(c, 0.36, 0.1, 0.36, std('#c8303a', { roughness: 0.95 }), 0, 0.53, 0.02); }
  const plate = (x, z) => { cyl(g, 0.13, 0.11, 0.02, std('#fbf8f2', { roughness: 0.2 }), x, 0.78, z, 28); };
  plate(-0.62, -0.3); plate(0, -0.66); plate(0.62, -0.3);
  cyl(g, 0.2, 0.2, 0.03, std('#a8784a', { roughness: 0.6 }), 0, 0.785, -0.2, 28);
  for (const [x, z] of [[-0.55, -0.05], [0.2, -0.6], [0.55, -0.05]]) { const gl = cyl(g, 0.035, 0.03, 0.12, new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.4, roughness: 0.05 }), x, 0.83, z, 16); gl.castShadow = false; }
  const veg = mesh(g, new THREE.SphereGeometry(0.13, 20, 10, 0, 7, 0, Math.PI / 2), std('#3a6a8a', { roughness: 0.3 }), 0.35, 0.77, -0.5); veg.rotation.x = Math.PI;
  return {
    g, H, seats, spots: { bread: [0, 0.8, -0.2], window: [0.95, 1.65, -D / 2] },
    shots: { open: [[0.2, 1.55, 2.2], [0, 0.9, -0.6]], spell: [[-0.4, 1.3, 1.5], [-0.9, 0.95, -0.4]], bread: [[0.4, 1.25, 1.3], [0, 1.0, -0.3]], ceiling: [[0.5, 1.1, 1.6], [0, 2.3, -0.3]], parents: [[-0.6, 1.4, 1.2], [0.6, 1.1, -0.8]], window: [[-0.4, 1.4, 0.8], [0.9, 1.5, -2.7]] },
  };
}

export function buildRooms() { return { bedroom: bedroom(), classroom: classroom(), gym: gym(), kitchen: kitchen() }; }
export { paint };
// shared builders for the chapter rooms (rooms1.js and later)
export const KIT = { std, mesh, box, cyl, paint, sign, shell, windowOn, skyTex, wallpaper, books, lamp, chair, lights, speckle };

// the bedroom on its own, for the last scene of the book
export { bedroom as bedroomRoom };
