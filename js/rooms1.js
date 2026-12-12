// Chapter 1 rooms: the old town library at midnight, Platform Midnight underneath it, a compartment on
// the Lantern Line, and Lake Inkwell crossed by lantern-boat. All built and painted in code, like rooms.js.
// Each room is a Group with lights, named spots, camera shots and (where something moves) a tick(dt, t).
import * as THREE from 'three';
import * as TX from './tex.js';
import { KIT } from './rooms.js?v=22';
const { std, mesh, box, cyl, paint, sign, shell, windowOn, wallpaper, books, lamp, chair, lights, speckle } = KIT;
const rnd = TX.rng(4242), V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, i = 1.5, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: i, roughness: 0.4 }, o));
const brass = () => std('#c9a24a', { metalness: 0.85, roughness: 0.3 });
function letterSprite(ch, col = '#fff2c8') { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glyph(ch), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); return s; }
function puffTex() { return paint(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(235,235,245,0.45)'); g.addColorStop(1, 'rgba(235,235,245,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
// a hanging lantern: brass cage, glowing glass, optional light. lantern.userData.set(k) sets how bright it is
function makeLantern(col = '#ffcf7a', light = true, power = 3, dist = 7) {
  const g = new THREE.Group(), b = brass(), glass = glowMat(col, 0, { transparent: true, opacity: 0.85 });
  cyl(g, 0.11, 0.14, 0.04, b, 0, 0.2, 0, 6); cyl(g, 0.02, 0.11, 0.1, b, 0, 0.27, 0, 6); mesh(g, new THREE.TorusGeometry(0.04, 0.008, 6, 12), b, 0, 0.34, 0);
  cyl(g, 0.09, 0.09, 0.28, glass, 0, 0.04, 0, 6); cyl(g, 0.12, 0.1, 0.04, b, 0, -0.12, 0, 6);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; box(g, 0.012, 0.3, 0.012, b, Math.cos(a) * 0.095, 0.04, Math.sin(a) * 0.095); }
  const flame = mesh(g, new THREE.SphereGeometry(0.035, 10, 8), glowMat('#ffe2a0', 0), 0, 0.02, 0); flame.scale.y = 1.6; flame.castShadow = false;
  let L = null; if (light) { L = new THREE.PointLight(col, 0, dist, 1.6); L.position.y = 0.02; g.add(L); }
  g.userData.k = 0;
  g.userData.set = k => { g.userData.k = k; glass.emissiveIntensity = k * 1.6; flame.material.emissiveIntensity = k * 3; flame.visible = k > 0.02; if (L) L.intensity = k * power; };
  g.userData.set(0);
  g.tick = (dt, t) => { const k = g.userData.k; if (k > 0) { const f = 1 + Math.sin(t * 13 + g.id) * 0.04 + Math.sin(t * 7.3) * 0.03; flame.scale.set(f, 1.6 * f, f); if (L) L.intensity = k * power * f; } };
  return g;
}
export { makeLantern, makeCastle };

// ============================================================== 1. The old town library, a minute before midnight
function library() {
  const g = new THREE.Group(), W = 12, D = 10, H = 5.5;
  const floor = std('#ffffff', TX.wood({ color: '#5a3820', planks: 6, seed: 31, repeat: [3, 3] }));
  const wall = wallpaper('#24382c', (x, w, h) => { x.strokeStyle = 'rgba(200,170,90,0.12)'; x.lineWidth = 2; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } x.fillStyle = 'rgba(200,170,90,0.1)'; for (let i = 16; i < w; i += 32) for (let j = 16; j < h; j += 40) { x.beginPath(); x.arc(i, j, 3, 0, 7); x.fill(); } }, [6, 2]);
  shell(g, W, D, H, { floor, wall, ceil: std('#2a1e16'), trim: std('#4a2e1a') });
  // night light: dim blue sky light, a moonbeam through the window, warm lamps
  g.add(new THREE.HemisphereLight(0x6a7ab0, 0x1a120c, 0.45));
  const moon = new THREE.DirectionalLight(0x9ab0ff, 1.1); moon.position.set(-9, 6, -1.5); moon.target.position.set(1, 0, 0.5); g.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); const sc = moon.shadow.camera; sc.left = sc.bottom = -7; sc.right = sc.top = 7; sc.far = 30; moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.02;
  const wood = std('#ffffff', TX.wood({ color: '#4a2c18', planks: 2, seed: 17 }));
  // tall bookshelves
  function shelf(x, z, ry, w = 2.2, h = 3.8) {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
    box(s, w, h, 0.06, wood, 0, h / 2, -0.2); for (const e of [-1, 1]) box(s, 0.07, h, 0.44, wood, e * (w / 2 - 0.035), h / 2, 0);
    box(s, w + 0.1, 0.12, 0.5, wood, 0, h + 0.06, 0); const n = Math.floor(h / 0.46);
    for (let k = 0; k < n; k++) { const y = 0.12 + k * 0.46; box(s, w - 0.1, 0.035, 0.4, wood, 0, y, 0); books(s, -w / 2 + 0.07, y + 0.02, 0.0, w - 0.15, 0, k * 7 + Math.floor(x * 3)); }
    return s;
  }
  for (const x of [-4.3, -2.0, 2.0, 4.3]) shelf(x, -D / 2 + 0.25, 0);
  for (const z of [-2.4, 0.0, 2.6]) shelf(-W / 2 + 0.25, z + (z === 0 ? 10 : 0), Math.PI / 2);   // left wall (the middle one is moved off-room so the window shows)
  for (const z of [-1.4, 1.0]) shelf(W / 2 - 0.25, z, -Math.PI / 2);
  // a rolling ladder
  const lad = new THREE.Group(); lad.position.set(-3.3, 0, -D / 2 + 0.75); lad.rotation.x = -0.22; g.add(lad);
  for (const s of [-1, 1]) box(lad, 0.05, 3.9, 0.05, std('#7a5232'), s * 0.22, 1.95, 0); for (let k = 0; k < 11; k++) box(lad, 0.44, 0.03, 0.04, std('#7a5232'), 0, 0.3 + k * 0.33, 0);
  // the tall arched window, with the moon and the sleeping town
  const sky = paint(256, 384, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060a1e'); gr.addColorStop(1, '#1e2a52'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; for (let k = 0; k < 90; k++) { x.globalAlpha = 0.3 + rnd() * 0.7; x.fillRect(rnd() * w, rnd() * h * 0.65, 1.5, 1.5); } x.globalAlpha = 1;
    const m = x.createRadialGradient(170, 90, 4, 170, 90, 70); m.addColorStop(0, 'rgba(255,250,225,1)'); m.addColorStop(0.32, 'rgba(255,248,215,1)'); m.addColorStop(0.36, 'rgba(200,210,255,0.35)'); m.addColorStop(1, 'rgba(200,210,255,0)'); x.fillStyle = m; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { const hx = i * 40 - 10 + rnd() * 10, hh = 50 + rnd() * 60; x.fillStyle = '#0c0a18'; x.fillRect(hx, h - hh, 34, hh); x.beginPath(); x.moveTo(hx - 4, h - hh); x.lineTo(hx + 17, h - hh - 22); x.lineTo(hx + 38, h - hh); x.fill(); x.fillStyle = '#ffcf6a'; if (rnd() < 0.35) x.fillRect(hx + 8, h - hh + 14, 7, 9); }
    x.fillStyle = '#0c0a18'; x.beginPath(); x.moveTo(70, h - 110); x.lineTo(84, h - 170); x.lineTo(98, h - 110); x.fill(); x.fillRect(74, h - 110, 20, 110); });
  windowOn(g, 1.5, 2.6, sky, -W / 2 + 0.03, 2.4, -0.1, Math.PI / 2, '#3a2414');
  const arch = mesh(g, new THREE.CircleGeometry(0.75, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x1e2a52 }), -W / 2 + 0.035, 3.7, -0.1, Math.PI / 2); arch.castShadow = false;
  // reading table with a green banker's lamp
  const tw = std('#ffffff', TX.wood({ color: '#6a4224', planks: 3, seed: 5 }));
  box(g, 2.2, 0.07, 1.1, tw, -3.0, 0.76, 1.2); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.08, 0.74, 0.08, std('#3a2414'), -3.0 + a * 1.0, 0.37, 1.2 + b * 0.45);
  chair(g, -3.5, 2.0, Math.PI, 0.46, '#4a2c18'); chair(g, -2.4, 0.45, 0, 0.46, '#4a2c18');
  function banker(x, z) { cyl(g, 0.08, 0.1, 0.03, brass(), x, 0.81, z); cyl(g, 0.012, 0.012, 0.3, brass(), x, 0.96, z, 8);
    const sh = mesh(g, new THREE.CylinderGeometry(0.05, 0.13, 0.12, 16, 1, true, 0, Math.PI), std('#1f6a3a', { emissive: 0x1f6a3a, emissiveIntensity: 0.4, side: THREE.DoubleSide, roughness: 0.3 }), x, 1.12, z); sh.rotation.z = Math.PI / 2; sh.rotation.y = Math.PI / 2;
    const L = new THREE.PointLight(0xffd08a, 2.2, 5, 1.6); L.position.set(x, 1.05, z); g.add(L); return L; }
  banker(-3.0, 1.2);
  for (let k = 0; k < 3; k++) box(g, 0.28, 0.04 + k * 0.01, 0.2, std(['#6a1a22', '#1f4d2b', '#2a4a8a'][k]), -2.6 + k * 0.05, 0.82 + k * 0.045, 1.0).rotation.y = k * 0.3;
  // the librarian's desk, by the front
  box(g, 1.8, 0.95, 0.7, wood, 3.4, 0.475, 2.6); box(g, 1.9, 0.05, 0.8, tw, 3.4, 0.97, 2.6); banker(3.9, 2.55);
  const bell = mesh(g, new THREE.SphereGeometry(0.06, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass(), 2.9, 1.0, 2.5);
  sign(g, 0.5, 0.14, paint(200, 56, x => { x.fillStyle = '#2a1a0a'; x.fillRect(0, 0, 200, 56); x.fillStyle = '#e8c46a'; x.font = '700 22px Georgia'; x.textAlign = 'center'; x.fillText('RETURNS', 100, 36); }), 3.4, 0.7, 2.96);
  // the grandfather clock: it is about to strike twelve
  const clock = new THREE.Group(); clock.position.set(W / 2 - 0.35, 0, -3.4); clock.rotation.y = -Math.PI / 2; g.add(clock);
  box(clock, 0.6, 2.3, 0.4, wood, 0, 1.15, 0); box(clock, 0.7, 0.75, 0.44, wood, 0, 2.6, 0); box(clock, 0.75, 0.1, 0.5, wood, 0, 3.0, 0);
  const face = sign(clock, 0.5, 0.5, paint(256, 256, (x, w, h) => { x.fillStyle = '#f2e6c8'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#3a2a14'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#2a1a0a'; x.font = '700 30px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle';
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.font = `700 ${i % 3 ? 20 : 28}px Georgia`; x.fillText(n, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); }); }), 0, 2.6, 0.225);
  const hands = new THREE.Group(); hands.position.set(0, 2.6, 0.24); clock.add(hands);
  const hourH = box(hands, 0.025, 0.13, 0.01, std('#1a1a1a'), 0, 0.06, 0), minH = new THREE.Group(); hands.add(minH); box(minH, 0.018, 0.2, 0.01, std('#1a1a1a'), 0, 0.09, 0.004);
  minH.rotation.z = 0.1;   // a minute before twelve
  const glassM = new THREE.MeshStandardMaterial({ color: 0x223344, transparent: true, opacity: 0.35, roughness: 0.05 });
  mesh(clock, new THREE.PlaneGeometry(0.4, 1.4), glassM, 0, 1.25, 0.205).castShadow = false;
  const pend = new THREE.Group(); pend.position.set(0, 1.85, 0.12); clock.add(pend); cyl(pend, 0.008, 0.008, 1.0, brass(), 0, -0.5, 0, 6); mesh(pend, new THREE.CylinderGeometry(0.12, 0.12, 0.02, 24), brass(), 0, -1.0, 0).rotation.x = Math.PI / 2;
  // ---- THE DOOR THAT WASN'T THERE (between the two middle shelves on the back wall)
  const door = new THREE.Group(); door.position.set(0, 0, -D / 2 + 0.04); g.add(door);
  const outlineM = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const [w, h, x, y] of [[0.06, 2.4, -0.62, 1.2], [0.06, 2.4, 0.62, 1.2]]) mesh(door, new THREE.PlaneGeometry(w, h), outlineM, x, y, 0.02).castShadow = false;
  const top = mesh(door, new THREE.RingGeometry(0.59, 0.65, 32, 1, 0, Math.PI), outlineM, 0, 2.4, 0.02); top.castShadow = false;
  const appear = new THREE.Group(); door.add(appear);   // grows up out of the floor
  const frameM = std('#ffffff', TX.wood({ color: '#3a2440', planks: 1, seed: 9 }));
  for (const s of [-1, 1]) box(appear, 0.16, 2.45, 0.2, frameM, s * 0.66, 1.22, 0.08);
  const archF = mesh(appear, new THREE.TorusGeometry(0.66, 0.08, 8, 24, Math.PI), frameM, 0, 2.43, 0.08); archF.scale.z = 1.25;
  const inside = mesh(appear, new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: paint(128, 256, (x, w, h) => { const gr = x.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(0.5, '#c87a3a'); gr.addColorStop(1, '#3a1a10'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(80,40,20,0.6)'; for (let k = 0; k < 9; k++) x.fillRect(0, h - 30 - k * 24, w, 5); }) }), 0, 1.2, -0.02);
  inside.scale.set(0.6, 1.2, 1); inside.castShadow = false; inside.visible = false;
  const hinge = new THREE.Group(); hinge.position.set(-0.58, 0, 0.1); appear.add(hinge);
  const leafTex = paint(128, 256, (x, w, h) => { x.fillStyle = '#2a1a3a'; x.fillRect(0, 0, w, h); speckle(x, w, h, 0.04, 800); x.strokeStyle = '#c9a24a'; x.lineWidth = 3; x.strokeRect(12, 14, w - 24, h / 2 - 22); x.strokeRect(12, h / 2 + 8, w - 24, h / 2 - 22);
    x.fillStyle = '#e8d08a'; const star = (cx, cy, r) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.42 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
    star(64, 64, 18); star(40, 190, 8); star(88, 170, 6); star(70, 215, 10); });
  const leaf = box(hinge, 1.16, 2.36, 0.07, std('#ffffff', { map: leafTex, roughness: 0.6 }), 0.58, 1.18, 0);
  mesh(hinge, new THREE.SphereGeometry(0.045, 12, 8), brass(), 1.0, 1.1, 0.06);
  const plate = sign(hinge, 0.5, 0.12, paint(256, 64, x => { x.fillStyle = '#c9a24a'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#2a1a0a'; x.font = '700 22px Georgia'; x.textAlign = 'center'; x.fillText('THE LANTERN LINE', 128, 30); x.font = 'italic 16px Georgia'; x.fillText('Platform Midnight', 128, 52); }), 0.58, 1.6, 0.04);
  const dLantern = makeLantern('#ffcf7a', true, 4, 8); dLantern.position.set(0, 2.95, 0.35); appear.add(dLantern);
  const spill = new THREE.PointLight(0xffb060, 0, 7, 1.5); spill.position.set(0, 1.3, 0.6); door.add(spill);
  const D1 = { outline: 0, appear: 0, open: 0, lit: 0 }; appear.scale.y = 0.001; appear.visible = false;
  door.tick = (dt, t) => {
    outlineM.opacity = D1.outline * (0.7 + 0.3 * Math.sin(t * 3));
    appear.visible = D1.appear > 0.001; appear.scale.y = Math.max(0.001, D1.appear);
    hinge.rotation.y = -D1.open * 1.75; inside.visible = D1.open > 0.01; spill.intensity = D1.open * 4; dLantern.userData.set(D1.lit); dLantern.tick(dt, t);
  };
  door.userData = D1;
  return {
    g, H, door, clock: { minH, hourH, pend }, tick: (dt, t) => { door.tick(dt, t); pend.rotation.z = Math.sin(t * 2.6) * 0.12; },
    spots: { wren: [0, 0, 1.4, Math.PI], mom: [-1.05, 0, 2.15, Math.PI - 0.25], dad: [1.05, 0, 2.25, Math.PI + 0.25], librarian: [2.5, 0, 0.6, -Math.PI / 2 - 0.6], enter: [0, 0, 4.6] },
    shots: { open: [[3.8, 2.7, 4.6], [-0.3, 1.3, -1.6]], door: [[0.5, 1.7, -1.4], [0, 1.4, -4.9]], spell: [[0.0, 2.15, 3.5], [0, 1.2, -2.6]], group: [[0.2, 1.65, -1.2], [0, 1.15, 1.9]], wren: [[0.3, 1.1, 0.45], [0, 1.08, 1.4]], librarian: [[1.1, 1.55, -0.7], [2.5, 1.4, 0.6]], clock: [[3.7, 1.9, -1.9], [5.6, 2.3, -3.4]], window: [[-3.0, 1.9, 1.8], [-6, 2.6, -0.1]] },
  };
}

// ============================================================== the train (used on the platform)
function makeTrain() {
  const T = new THREE.Group(), body = new THREE.Group(); T.add(body);
  const plum = std('#3a1a34', { roughness: 0.45, metalness: 0.3 }), violet = std('#2a1a40', { roughness: 0.35, metalness: 0.5 }), dark = std('#141018', { roughness: 0.6, metalness: 0.4 }), red = std('#9a2a2a', { roughness: 0.5, metalness: 0.3 }), b = brass(), gold = std('#e0b860', { metalness: 0.9, roughness: 0.25 });
  // ---- locomotive: front at x = 0, the train runs toward -x
  box(body, 8.6, 0.35, 2.2, dark, 4.4, 0.95, 0);
  const boiler = mesh(body, new THREE.CylinderGeometry(0.95, 0.95, 5.2, 32), violet, 3.2, 2.05, 0); boiler.rotation.z = Math.PI / 2;
  for (const x of [1.3, 2.6, 3.9, 5.2]) { const r = mesh(body, new THREE.TorusGeometry(0.96, 0.035, 8, 32), b, x, 2.05, 0); r.rotation.y = Math.PI / 2; }
  const smoke = mesh(body, new THREE.CylinderGeometry(1.0, 1.0, 0.6, 32), dark, 0.4, 2.05, 0); smoke.rotation.z = Math.PI / 2;
  const fd = mesh(body, new THREE.CylinderGeometry(0.8, 0.8, 0.06, 32), dark, 0.08, 2.05, 0); fd.rotation.z = Math.PI / 2;
  const lampG = new THREE.Group(); lampG.position.set(0.05, 3.05, 0); body.add(lampG); box(lampG, 0.4, 0.4, 0.4, b, 0, 0, 0);
  const hl = mesh(lampG, new THREE.CircleGeometry(0.15, 20), glowMat('#fff2c8', 3), -0.205, 0, 0, -Math.PI / 2); hl.castShadow = false;
  const head = new THREE.SpotLight(0xfff0c8, 30, 40, 0.45, 0.5, 1.2); head.position.set(0.05, 3.05, 0); head.target.position.set(-20, 0, 0); body.add(head, head.target);
  // the smokestack, steam dome and whistle
  cyl(body, 0.3, 0.24, 1.0, dark, 1.1, 3.25, 0); cyl(body, 0.42, 0.3, 0.25, dark, 1.1, 3.85, 0); mesh(body, new THREE.TorusGeometry(0.4, 0.05, 8, 24), b, 1.1, 3.97, 0).rotation.x = Math.PI / 2;
  mesh(body, new THREE.SphereGeometry(0.4, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), b, 3.3, 2.9, 0); cyl(body, 0.06, 0.06, 0.35, b, 4.4, 3.1, 0);
  // the cow-catcher (a wedge of bars)
  for (let k = -3; k <= 3; k++) { const bar = box(body, 0.06, 0.06, 1.1, red, -0.55, 0.55, k * 0.3); bar.rotation.z = 0.7; bar.rotation.y = k * 0.18; }
  box(body, 0.25, 0.3, 2.3, red, -0.1, 0.95, 0);
  // the cab
  box(body, 2.0, 2.3, 2.5, plum, 6.6, 2.25, 0); mesh(body, new THREE.CylinderGeometry(1.4, 1.4, 2.3, 24, 1, false, 0, Math.PI), dark, 6.6, 3.2, 0).rotation.set(0, 0, Math.PI / 2);
  for (const s of [-1, 1]) { const w = mesh(body, new THREE.PlaneGeometry(0.8, 0.7), glowMat('#ffcf7a', 1.2), 6.5, 2.8, s * 1.26, s > 0 ? 0 : Math.PI); w.castShadow = false; }
  // the tender, with the name painted in gold
  box(body, 2.6, 1.9, 2.4, plum, 9.1, 2.0, 0); box(body, 2.6, 0.1, 2.5, b, 9.1, 2.98, 0);
  const nameT = paint(512, 128, x => { x.fillStyle = '#3a1a34'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#e0b860'; x.lineWidth = 4; x.strokeRect(10, 10, 492, 108); x.fillStyle = '#f0d080'; x.font = '700 54px Georgia'; x.textAlign = 'center'; x.fillText('LANTERN LINE', 256, 84); });
  for (const s of [-1, 1]) sign(body, 2.3, 0.58, nameT, 9.1, 2.05, s * 1.215, s > 0 ? 0 : Math.PI);
  // wheels: three big red drivers a side, two small leaders
  const wheels = [];
  function wheel(x, r, z) { const w = new THREE.Group(); w.position.set(x, r, z); body.add(w); const disc = mesh(w, new THREE.CylinderGeometry(r, r, 0.12, 28), red, 0, 0, 0); disc.rotation.x = Math.PI / 2;
    mesh(w, new THREE.TorusGeometry(r, 0.04, 6, 28), dark, 0, 0, z > 0 ? 0.06 : -0.06); for (let k = 0; k < 6; k++) { const sp = box(w, 0.05, r * 1.8, 0.03, b, 0, 0, z > 0 ? 0.07 : -0.07); sp.rotation.z = k / 6 * Math.PI; }
    cyl(w, 0.08, 0.08, 0.16, b, 0, 0, 0).rotation.x = Math.PI / 2; wheels.push([w, r]); }
  for (const z of [-1.05, 1.05]) { wheel(0.9, 0.45, z); wheel(2.0, 0.45, z); for (const x of [3.3, 4.8, 6.3]) wheel(x, 0.75, z); wheel(8.4, 0.5, z); wheel(9.8, 0.5, z); }
  const rods = []; for (const z of [-1.2, 1.2]) { const r = box(body, 3.1, 0.08, 0.05, b, 4.8, 0.75, z); rods.push(r); }
  // ---- two carriages, warm lit windows
  const winTex = paint(512, 128, (x, w, h) => { x.fillStyle = '#3a1a34'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0b860'; x.fillRect(0, 106, w, 6); x.fillRect(0, 12, w, 3);
    for (let i = 0; i < 6; i++) { const wx = 18 + i * 82; const gr = x.createLinearGradient(0, 28, 0, 92); gr.addColorStop(0, '#ffe2a0'); gr.addColorStop(1, '#e89a4a'); x.fillStyle = gr; x.fillRect(wx, 28, 60, 64); x.fillStyle = '#3a1a34'; x.fillRect(wx + 28, 28, 4, 64);
      x.fillStyle = 'rgba(60,30,20,0.5)'; x.beginPath(); x.arc(wx + 18, 92, 12, Math.PI, 0); x.fill(); x.beginPath(); x.arc(wx + 44, 92, 10, Math.PI, 0); x.fill(); } });
  const winM = std('#ffffff', { map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.55, roughness: 0.5 });
  for (const cx of [16.5, 27.2]) {
    box(body, 10.2, 2.3, 2.6, plum, cx, 2.1, 0);
    for (const s of [-1, 1]) sign(body, 10.0, 2.0, winTex, cx, 2.2, s * 1.305, s > 0 ? 0 : Math.PI).material = winM;
    const roof = mesh(body, new THREE.CylinderGeometry(1.45, 1.45, 10.4, 24, 1, false, 0, Math.PI), dark, cx, 3.0, 0); roof.rotation.set(0, 0, Math.PI / 2); roof.scale.set(1, 1, 0.45);
    box(body, 10.4, 0.25, 2.2, dark, cx, 0.85, 0);
    for (const x of [-3.8, -3.0, 3.0, 3.8]) for (const z of [-1.0, 1.0]) wheel(cx + x, 0.42, z);
    box(body, 0.6, 0.2, 0.6, dark, cx - 5.4, 1.2, 0);   // coupling
  }
  // ---- a real door on the first carriage (platform side), hinged at its front edge so it swings out onto the platform
  const DX = 12.2, dHinge = new THREE.Group(); dHinge.position.set(DX - 0.45, 0, 1.335); body.add(dHinge);
  const dPanel = std('#4a2244', { roughness: 0.4, metalness: 0.3 });
  box(dHinge, 0.9, 1.95, 0.05, dPanel, 0.45, 1.98, 0);
  const dWin = mesh(dHinge, new THREE.PlaneGeometry(0.5, 0.55), std('#ffffff', { color: 0xffd890, emissive: 0xffb860, emissiveIntensity: 0.7, roughness: 0.3 }), 0.45, 2.45, 0.03); dWin.castShadow = false;
  mesh(dHinge, new THREE.SphereGeometry(0.035, 10, 8), b, 0.8, 1.95, 0.05);
  for (const s of [-1, 1]) box(body, 0.06, 2.05, 0.06, b, DX + s * 0.48, 1.98, 1.33);  // brass frame
  // the warm vestibule you see when it opens, and a little brass step
  const vest = mesh(body, new THREE.PlaneGeometry(0.9, 1.95), new THREE.MeshBasicMaterial({ color: 0x5a3020 }), DX, 1.98, 1.312); vest.castShadow = false;
  box(body, 0.95, 0.06, 0.3, b, DX, 1.0, 1.45);
  T.userData.door = { x: DX, open(k) { dHinge.rotation.y = -1.75 * k; } };
  // ---- word steam: puffs and glowing letters rise from the stack
  const pt = puffTex(), puffs = [], lets = [], WORDSMOKE = 'lanternmidnightquillmoorwordsspelledsteamstarlightinkwell';
  for (let k = 0; k < 26; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, color: 0xdcd8e8, transparent: true, depthWrite: false, opacity: 0 })); s.userData.t = k / 26 * 3; body.add(s); puffs.push(s); }
  for (let k = 0; k < 14; k++) { const s = letterSprite(WORDSMOKE[k * 3 % WORDSMOKE.length], '#ffe8b0'); s.userData.t = k / 14 * 3.5; s.userData.dx = (rnd() - 0.5) * 0.6; body.add(s); lets.push(s); }
  const S = { speed: 0, steam: 1, dist: 0 };
  T.tick = (dt, t) => {
    S.dist += S.speed * dt;
    wheels.forEach(([w, r]) => { w.rotation.z = S.dist / r; }); rods.forEach(r => { const a = S.dist / 0.75; r.position.x = 4.8 + Math.cos(a) * 0.25; r.position.y = 0.75 + Math.sin(a) * 0.25; });
    const rate = 0.6 + Math.min(2, Math.abs(S.speed) * 0.25);
    puffs.forEach(p => { p.userData.t += dt * rate; const k = (p.userData.t % 3) / 3; p.position.set(1.1 + k * (2 + S.speed * 0.4), 4.0 + k * 3.2, Math.sin(p.userData.t * 2 + p.id) * 0.3 * k); const s = 0.5 + k * 2.4; p.scale.set(s, s, 1); p.material.opacity = S.steam * (k < 0.1 ? k * 8 : 1 - k) * 0.8; });
    lets.forEach(p => { p.userData.t += dt * rate * 0.8; const k = (p.userData.t % 3.5) / 3.5; p.position.set(1.1 + p.userData.dx + k * (1.5 + S.speed * 0.4), 4.2 + k * 3.6, Math.sin(p.userData.t * 3) * 0.4); const s = 0.35 + k * 0.4; p.scale.set(s, s, 1); p.material.opacity = S.steam * (k < 0.15 ? k * 6 : (1 - k) * 1.1); });
    body.position.y = S.speed ? Math.sin(t * 20) * 0.006 : 0;
  };
  T.userData.S = S; T.userData.setLamp = k => { head.intensity = 30 * k; hl.material.emissiveIntensity = 3 * k; };
  return T;
}

// ============================================================== 2. Platform Midnight (under the library)
function platform() {
  const g = new THREE.Group(), L = 44;
  const st = TX.stone({ color: '#6a6270', color2: '#7a7068', rows: 7, soot: true, repeat: [12, 3], seed: 41 });
  const stoneM = std(0xffffff, { map: st.map, normalMap: st.normalMap, roughnessMap: st.roughnessMap });
  const fl = TX.stone({ color: '#4a4450', color2: '#6a6268', floor: true, rows: 4, mortar: 3, bevel: 3, polish: true, repeat: [16, 2.5], seed: 43, strength: 3 });
  const floorM = std(0xffffff, { map: fl.map, normalMap: fl.normalMap, roughnessMap: fl.roughnessMap });
  // the platform (y 0, z -1.6 .. 4.4), the track bed below it, the vault over everything
  box(g, L, 1.1, 6.0, floorM, 0, -0.55, 1.4); box(g, L, 0.08, 0.3, std('#d8c070', { roughness: 0.6 }), 0, 0.005, -1.45);   // painted edge
  const bed = mesh(g, new THREE.PlaneGeometry(L, 6), std('#2a2620', { roughness: 1 }), 0, -1.1, -4.4); bed.rotation.x = -Math.PI / 2;
  for (let x = -L / 2; x < L / 2; x += 0.7) box(g, 0.22, 0.1, 2.4, std('#3a2a1e'), x, -1.05, -3.2);
  for (const z of [-3.92, -2.48]) box(g, L, 0.1, 0.08, std('#8a8a90', { metalness: 0.9, roughness: 0.35 }), 0, -0.95, z);
  const vault = mesh(g, new THREE.CylinderGeometry(7.4, 7.4, L, 40, 1, true, -Math.PI / 2, Math.PI), std(0xffffff, { map: st.map.clone(), normalMap: st.normalMap, side: THREE.BackSide }), 0, 0, -0.6);
  vault.rotation.z = Math.PI / 2; vault.material.map.repeat.set(10, 8); vault.material.map.needsUpdate = true; vault.castShadow = false;
  const back = mesh(g, new THREE.PlaneGeometry(L, 8), stoneM, 0, 3, 4.4, Math.PI); back.castShadow = false;
  for (const s of [-1, 1]) { const end = mesh(g, new THREE.CircleGeometry(7.4, 40, 0, Math.PI), std(0x0a0a0e), s * L / 2, -1.1, -0.6, -s * Math.PI / 2); end.castShadow = false; }
  // cast-iron columns and hanging lanterns
  const iron = std('#1f3a34', { metalness: 0.6, roughness: 0.4 }), lanterns = [];
  for (let x = -18; x <= 18; x += 6) { cyl(g, 0.12, 0.16, 4.6, iron, x, 2.3, 0.4, 12); cyl(g, 0.28, 0.28, 0.2, iron, x, 0.1, 0.4, 12); mesh(g, new THREE.TorusGeometry(0.2, 0.05, 6, 16), brass(), x, 4.1, 0.4).rotation.x = Math.PI / 2; }
  for (let x = -15; x <= 15; x += 6) { const ln = makeLantern('#ffc870', Math.abs(x) < 10, 5, 9); ln.position.set(x, 3.1, 0.4); g.add(ln); cyl(g, 0.01, 0.01, 1.0, std('#222'), x, 3.95, 0.4, 4); ln.userData.set(1); lanterns.push(ln); }
  g.add(new THREE.HemisphereLight(0x8a7ab0, 0x2a1a10, 0.5));
  const key = new THREE.DirectionalLight(0xffd8a0, 0.9); key.position.set(4, 6, 6); key.target.position.set(0, 0, 0); g.add(key, key.target); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const kc = key.shadow.camera; kc.left = kc.bottom = -10; kc.right = kc.top = 10; kc.far = 30; key.shadow.bias = -0.0005;
  // the big sign
  const big = paint(1024, 200, x => { x.fillStyle = '#1f3a34'; x.fillRect(0, 0, 1024, 200); x.strokeStyle = '#e0b860'; x.lineWidth = 8; x.strokeRect(10, 10, 1004, 180); x.fillStyle = '#f0d080'; x.font = '700 86px Georgia'; x.textAlign = 'center'; x.fillText('PLATFORM MIDNIGHT', 512, 112); x.font = 'italic 40px Georgia'; x.fillText('The Lantern Line · to Quillmoor by way of Lake Inkwell', 512, 170); });
  sign(g, 7, 1.37, big, 0, 3.6, 4.38, Math.PI, 0.35);
  // the stairs up to the library (the door Wren came through)
  const stairs = new THREE.Group(); stairs.position.set(-6, 0, 4.4); g.add(stairs);
  for (const s of [-1, 1]) box(stairs, 0.35, 3.2, 0.5, stoneM, s * 1.1, 1.6, -0.1); mesh(stairs, new THREE.TorusGeometry(1.1, 0.18, 8, 20, Math.PI), stoneM, 0, 3.2, -0.1);
  const glowIn = mesh(stairs, new THREE.PlaneGeometry(1.9, 4.2), new THREE.MeshBasicMaterial({ map: paint(64, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(1, '#5a2a14'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(60,30,10,0.5)'; for (let k = 0; k < 10; k++) x.fillRect(0, k * 13 + 4, w, 3); }) }), 0, 2.1, 0.12, Math.PI); glowIn.castShadow = false;
  const stairL = new THREE.PointLight(0xffb060, 3, 6, 1.6); stairL.position.set(-6, 1.5, 3.4); g.add(stairL);
  // the ticket booth
  const booth = new THREE.Group(); booth.position.set(3.5, 0, 3.4); g.add(booth); const bw = std('#2a4a3a', { roughness: 0.5 }), bt = std('#e0b860', { metalness: 0.8, roughness: 0.3 });
  box(booth, 2.4, 1.05, 1.4, bw, 0, 0.525, 0); box(booth, 2.6, 0.08, 1.6, bt, 0, 1.08, -0.05);
  for (const s of [-1, 1]) box(booth, 0.3, 1.5, 1.4, bw, s * 1.05, 1.85, 0); box(booth, 2.4, 0.5, 1.4, bw, 0, 2.85, 0);
  mesh(booth, new THREE.CylinderGeometry(1.4, 1.4, 1.6, 20, 1, false, 0, Math.PI), bw, 0, 3.1, 0).rotation.set(Math.PI / 2, Math.PI / 2, 0);
  sign(booth, 1.6, 0.36, paint(400, 90, x => { x.fillStyle = '#1a2a22'; x.fillRect(0, 0, 400, 90); x.fillStyle = '#f0d080'; x.font = '700 50px Georgia'; x.textAlign = 'center'; x.fillText('TICKETS', 200, 64); }), 0, 2.85, -0.71, Math.PI, 0.3);
  const bl = new THREE.PointLight(0xffd08a, 2.5, 4, 1.6); bl.position.set(0, 2.2, 0.1); booth.add(bl);
  for (let k = 0; k < 5; k++) box(booth, 0.2, 0.012, 0.12, std(['#f2e8d0', '#e8d0f0', '#d0e8f0'][k % 3]), -0.6 + k * 0.08, 1.13 + k * 0.012, -0.4).rotation.y = k * 0.2;
  // trunks, a bench, a station clock
  const trunk = (x, z, c, r) => { const t = box(g, 0.9, 0.5, 0.55, std(c, { roughness: 0.7 }), x, 0.25, z, r); box(g, 0.92, 0.05, 0.57, bt, x, 0.42, z, r); return t; };
  trunk(-2.3, 2.6, '#6a2a22', 0.2); trunk(-2.1, 2.65, '#2a3a6a', -0.1).position.y = 0.75; trunk(7.5, 2.2, '#3a5a2a', 0.4); trunk(-10, 1.8, '#5a3a1a', -0.3);
  const bench = new THREE.Group(); bench.position.set(-12, 0, 3.6); g.add(bench); box(bench, 2.2, 0.06, 0.5, std('#6a4224'), 0, 0.46, 0); box(bench, 2.2, 0.5, 0.05, std('#6a4224'), 0, 0.75, 0.23); for (const s of [-1, 1]) box(bench, 0.08, 0.46, 0.5, iron, s * 1.0, 0.23, 0);
  const clk = new THREE.Group(); clk.position.set(0, 4.7, 0.4); g.add(clk); for (const s of [-1, 1]) { const f = sign(clk, 0.8, 0.8, paint(200, 200, x => { x.fillStyle = '#f2e6c8'; x.beginPath(); x.arc(100, 100, 96, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#1f3a34'; x.stroke(); x.fillStyle = '#1a1a1a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.fillRect(100 + Math.cos(a) * 80 - 3, 100 + Math.sin(a) * 80 - 3, 6, 6); } x.lineWidth = 7; x.strokeStyle = '#1a1a1a'; x.beginPath(); x.moveTo(100, 100); x.lineTo(100, 30); x.moveTo(100, 100); x.lineTo(104, 50); x.stroke(); }), 0, 0, s * 0.06, s > 0 ? 0 : Math.PI); f.material.emissive = new THREE.Color(0x332211); }
  cyl(clk, 0.42, 0.42, 0.1, iron, 0, 0, 0).rotation.x = Math.PI / 2;
  const train = makeTrain(); train.position.set(60, -1.0, -3.2); g.add(train);
  return {
    g, train, lanterns, tick: (dt, t) => { train.tick(dt, t); lanterns.forEach(l => l.tick(dt, t)); },
    spots: { wren: [-1.0, 0, 1.2, Math.PI], booth: [3.5, 0, 3.75, Math.PI], window: [3.5, 0, 2.2, 0], mom: [-2.0, 0, 1.6, Math.PI - 0.4], dad: [-0.1, 0, 1.9, Math.PI + 0.4], stairs: [-6, 0, 3.6], theo: [-9, 0, 2.2], door: [-0.2, 0, -1.3] },
    shots: { open: [[3.5, 2.5, -0.9], [-3, 1.0, 2.2]], booth: [[3.0, 1.55, 0.9], [3.5, 1.5, 3.6]], ticket: [[2.6, 1.5, 0.7], [3.5, 1.2, 2.4]], arrive: [[-6, 1.4, 0.6], [12, 1.6, -3.2]], train: [[-7, 2.0, 1.8], [2, 2.2, -3.2]], steam: [[-2, 1.6, 1.6], [0, 5.5, -3]], group: [[-0.6, 1.6, -0.8], [-0.8, 1.15, 1.9]], wren: [[-0.75, 1.12, 0.25], [-1.0, 1.08, 1.2]], theo: [[-6.5, 1.5, 0.4], [-8.5, 1.1, 2.2]] },
  };
}

// ============================================================== 3. A compartment on the Lantern Line
function compartment() {
  const g = new THREE.Group(), W = 2.6, D = 2.4, H = 2.35;
  const panel = std('#ffffff', TX.wood({ color: '#5a2a3a', planks: 4, seed: 61 })), wood = std('#ffffff', TX.wood({ color: '#4a2a1a', planks: 2, seed: 63 }));
  const carpet = std('#ffffff', { map: paint(128, 128, (x, w, h) => { x.fillStyle = '#4a1a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a24a'; x.lineWidth = 3; x.strokeRect(10, 10, 108, 108); x.fillStyle = '#7a3a4a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(16 + i * 32, 16 + j * 32, 5, 0, 7); x.fill(); } }, [2, 2]), roughness: 0.95 });
  shell(g, W, D, H, { floor: carpet, wall: panel, ceil: std('#e8dcc4'), trim: brass() });
  // the near wall is replaced by a door to the corridor (camera side), so carve it: hide the shell's near wall
  g.children.filter(m => m.isMesh && m.geometry.type === 'PlaneGeometry' && Math.abs(m.position.z - D / 2) < 0.01).forEach(m => m.visible = false);
  for (const s of [-1, 1]) box(g, (W - 0.9) / 2, H, 0.06, panel, s * (W / 2 - (W - 0.9) / 4), H / 2, D / 2);
  box(g, 0.9, 0.35, 0.06, panel, 0, H - 0.175, D / 2);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xc8d8e8, transparent: true, opacity: 0.18, roughness: 0.05 });
  const slider = new THREE.Group(); slider.position.set(0, 0, D / 2 + 0.05); g.add(slider);
  for (const s of [-1, 1]) box(slider, 0.06, 2.0, 0.04, brass(), s * 0.42, 1.0, 0); box(slider, 0.9, 0.06, 0.04, brass(), 0, 2.0, 0); box(slider, 0.9, 0.7, 0.04, panel, 0, 0.35, 0);
  mesh(slider, new THREE.PlaneGeometry(0.8, 1.25), glassM, 0, 1.33, 0).castShadow = false; slider.position.x = 0.85;  // open
  // the window: a scrolling night outside, the moon holding still
  const outTex = paint(2048, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#070b22'); gr.addColorStop(0.6, '#1a2650'); gr.addColorStop(1, '#2a2a4a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; for (let k = 0; k < 400; k++) { x.globalAlpha = 0.2 + rnd() * 0.8; x.fillRect(rnd() * w, rnd() * h * 0.55, 1.6, 1.6); } x.globalAlpha = 1;
    const ridge = (y0, amp, col, f) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y0 - Math.abs(Math.sin(i / f) * amp) - Math.sin(i / (f * 0.37)) * amp * 0.3); x.lineTo(w, h); x.fill(); };
    ridge(300, 120, '#1c2244', 160); x.fillStyle = 'rgba(230,235,255,0.5)'; for (let i = 0; i < w; i += 160) { x.beginPath(); x.moveTo(i + 70, 186); x.lineTo(i + 80, 180); x.lineTo(i + 92, 190); x.fill(); }
    ridge(370, 60, '#121630', 90);
    x.fillStyle = '#0a0c1c'; for (let i = 0; i < w; i += 14 + rnd() * 20) { const th = 40 + rnd() * 70, tx = i; x.beginPath(); x.moveTo(tx, 470 - th); x.lineTo(tx - 14, 470); x.lineTo(tx + 14, 470); x.fill(); }
    x.fillRect(0, 466, w, 46); x.fillStyle = '#ffcf6a'; for (let k = 0; k < 14; k++) { x.globalAlpha = 0.7; x.fillRect(rnd() * w, 400 + rnd() * 40, 3, 3); } x.globalAlpha = 1; });
  outTex.wrapS = THREE.RepeatWrapping; outTex.repeat.set(0.45, 1);
  const tunTex = paint(512, 256, (x, w, h) => { x.fillStyle = '#100c0a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { x.fillStyle = `rgba(${60 + rnd() * 40},${50 + rnd() * 30},${40 + rnd() * 30},0.5)`; x.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 30, 10 + rnd() * 8); } x.fillStyle = 'rgba(255,190,110,0.8)'; x.fillRect(250, 110, 10, 16); });
  tunTex.wrapS = THREE.RepeatWrapping; tunTex.repeat.set(1.2, 1);
  const outM = new THREE.MeshBasicMaterial({ map: outTex }); const out = mesh(g, new THREE.PlaneGeometry(5, 2.6), outM, 0, 1.4, -D / 2 - 0.7); out.castShadow = false;
  const moonS = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(255,250,230,1)', 'rgba(190,200,255,0.25)'), transparent: true, depthWrite: false })); moonS.position.set(0.55, 1.85, -D / 2 - 0.6); moonS.scale.set(0.35, 0.35, 1); g.add(moonS);
  // cut the window hole: the far wall becomes four boxes around a 1.5 x 0.95 opening
  g.children.filter(m => m.isMesh && m.geometry.type === 'PlaneGeometry' && Math.abs(m.position.z + D / 2) < 0.01 && Math.abs(m.position.y - H / 2) < 0.01).forEach(m => m.visible = false);
  const wy0 = 0.95, wy1 = 1.9, ww = 1.5;
  box(g, W, wy0, 0.08, panel, 0, wy0 / 2, -D / 2); box(g, W, H - wy1, 0.08, panel, 0, (H + wy1) / 2, -D / 2); for (const s of [-1, 1]) box(g, (W - ww) / 2, wy1 - wy0, 0.08, panel, s * (ww / 2 + (W - ww) / 4), (wy0 + wy1) / 2, -D / 2);
  for (const [w, h, x, y] of [[ww + 0.1, 0.06, 0, wy0], [ww + 0.1, 0.06, 0, wy1], [0.06, wy1 - wy0, -ww / 2, (wy0 + wy1) / 2], [0.06, wy1 - wy0, ww / 2, (wy0 + wy1) / 2]]) box(g, w, h, 0.1, brass(), x, y, -D / 2 + 0.02);
  box(g, ww + 0.2, 0.04, 0.22, wood, 0, wy0 - 0.03, -D / 2 + 0.1);   // a little table under the window
  mesh(g, new THREE.PlaneGeometry(ww, wy1 - wy0), new THREE.MeshStandardMaterial({ color: 0xaac0e0, transparent: true, opacity: 0.08, roughness: 0.02 }), 0, (wy0 + wy1) / 2, -D / 2 + 0.035).castShadow = false;
  // curtains
  for (const s of [-1, 1]) { const c = box(g, 0.22, 1.25, 0.05, std('#7a2a3a', { roughness: 0.95 }), s * 0.92, 1.45, -D / 2 + 0.1); }
  // two plush benches facing each other
  const plush = std('#ffffff', { map: paint(64, 64, (x, w, h) => { x.fillStyle = '#2a4a6a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } }, [3, 3]), roughness: 0.95 });
  for (const s of [-1, 1]) { const x0 = s * (W / 2 - 0.22); box(g, 0.43, 0.4, D - 0.2, wood, x0, 0.2, -0.05); box(g, 0.45, 0.1, D - 0.3, plush, x0, 0.43, -0.05);   // a child's depth, so knees bend over the edge
    box(g, 0.14, 0.75, D - 0.3, plush, s * (W / 2 - 0.08), 0.85, -0.05);
    box(g, 0.4, 0.03, D - 0.2, brass(), s * (W / 2 - 0.22), 1.95, -0.05); for (let k = 0; k < 3; k++) box(g, 0.3, 0.04, D - 0.3, brass(), s * (W / 2 - 0.22), 1.93, -0.05).visible = k === 0; }
  // luggage on the racks
  box(g, 0.32, 0.3, 0.6, std('#6a2a22'), -1.08, 2.12, -0.5); box(g, 0.3, 0.26, 0.5, std('#2a3a6a'), 1.08, 2.1, 0.3); mesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.5, 12), std('#c8a040'), 1.1, 2.1, -0.6).rotation.x = Math.PI / 2;
  // lamps: a ceiling globe and two sconces (the tunnel turns them down)
  const globe = mesh(g, new THREE.SphereGeometry(0.16, 20, 14), glowMat('#ffe2b0', 1.4), 0, H - 0.2, 0); globe.castShadow = false;
  const cl = new THREE.PointLight(0xffd8a8, 3.0, 6, 1.4); cl.position.set(0, H - 0.4, 0); g.add(cl);
  const sconces = []; for (const s of [-1, 1]) { const sl = mesh(g, new THREE.SphereGeometry(0.06, 12, 8), glowMat('#ffd08a', 1.5), s * (W / 2 - 0.06), 1.6, -0.9); sl.castShadow = false; sconces.push(sl); }
  g.add(new THREE.HemisphereLight(0x8a90c0, 0x2a1a14, 0.45));
  const moonL = new THREE.DirectionalLight(0xa0b0ff, 0.5); moonL.position.set(0.5, 3, -5); g.add(moonL);
  // the corridor outside the door
  const cor = new THREE.Group(); cor.position.set(0, 0, D / 2 + 0.6); g.add(cor);
  mesh(cor, new THREE.PlaneGeometry(26, 1.1), carpet, 0, 0.002, 0).rotation.x = -Math.PI / 2;
  const cw = mesh(cor, new THREE.PlaneGeometry(26, H), panel, 0, H / 2, 0.55, Math.PI); cw.castShadow = false;
  const cc = mesh(cor, new THREE.PlaneGeometry(26, 1.1), std('#e8dcc4'), 0, H, 0); cc.rotation.x = Math.PI / 2;
  for (let x = -12; x <= 12; x += 2.4) { const w = mesh(cor, new THREE.PlaneGeometry(1.2, 0.8), outM, x, 1.4, 0.54, Math.PI); w.castShadow = false; box(cor, 1.3, 0.05, 0.06, brass(), x, 1.82, 0.52); box(cor, 1.3, 0.05, 0.06, brass(), x, 0.98, 0.52); }
  for (let x = -10; x <= 10; x += 5) { const cg = mesh(cor, new THREE.SphereGeometry(0.1, 12, 8), glowMat('#ffe2b0', 1.2), x, H - 0.12, 0); cg.castShadow = false; }
  const corL = new THREE.PointLight(0xffd8a8, 2, 8, 1.4); corL.position.set(-5, H - 0.3, D / 2 + 0.6); g.add(corL);
  for (const x of [-12.4, 12.4]) box(cor, 0.06, H, 1.1, panel, x, H / 2, 0);
  // the compartment side of the corridor: more compartment doors, all shut
  const doorsT = paint(512, 128, (x, w, h) => { x.fillStyle = '#5a2a3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const dx = 90 + i * 256; x.fillStyle = '#c9a24a'; x.fillRect(dx, 14, 84, 108); x.fillStyle = '#3a1a24'; x.fillRect(dx + 5, 19, 74, 98); x.fillStyle = 'rgba(255,215,150,0.75)'; x.fillRect(dx + 10, 24, 64, 50); x.fillStyle = '#c9a24a'; x.fillRect(dx + 60, 80, 8, 8); } });
  doorsT.wrapS = THREE.RepeatWrapping;
  for (const [x0, x1] of [[-12.4, -W / 2], [W / 2, 12.4]]) { const w = x1 - x0, t = doorsT.clone(); t.repeat.set(w / 4.6, 1); t.needsUpdate = true;
    const m = mesh(cor, new THREE.PlaneGeometry(w, H), std('#ffffff', { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12, roughness: 0.6 }), (x0 + x1) / 2, H / 2, -0.57); m.castShadow = false; }
  const C = { speed: 0.04, tunnel: 0, lamps: 1 };
  return {
    g, slider, C,
    tick: (dt, t) => {
      outTex.offset.x += C.speed * dt; tunTex.offset.x += C.speed * dt * 8;
      const tn = C.tunnel > 0.5; outM.map = tn ? tunTex : outTex; moonS.visible = !tn;
      const lk = C.lamps * (1 + Math.sin(t * 31) * 0.02 * (C.lamps < 1 ? 6 : 0));
      cl.intensity = 3.0 * lk; globe.material.emissiveIntensity = 1.4 * lk; sconces.forEach(s => s.material.emissiveIntensity = 1.5 * lk); corL.intensity = 2 * lk;
      g.position.y = Math.sin(t * 9) * 0.003;   // the rails go clickety-clack
    },
    spots: { wren: [-(W / 2 - 0.36), 0.43, -0.55, Math.PI / 2], theo: [-(W / 2 - 0.36), 0.43, 0.45, Math.PI / 2], ada: [W / 2 - 0.36, 0.43, -0.55, -Math.PI / 2], mibs: [W / 2 - 0.36, 0.43, 0.45, -Math.PI / 2], stand: [0, 0, 0.05, Math.PI], doorway: [0.05, 0, D / 2 + 0.25, Math.PI], sloth: [-7, 0, D / 2 + 0.6, Math.PI / 2] },
    shots: { open: [[0.0, 1.95, 1.15], [0, 0.7, -0.35]], wren: [[0.55, 1.15, -0.05], [-0.9, 0.95, -0.55]], ada: [[-0.55, 1.15, -0.05], [0.9, 0.95, -0.55]], theo: [[0.6, 1.15, -0.35], [-0.9, 0.95, 0.45]], mibs: [[-0.6, 1.15, -0.35], [0.9, 0.95, 0.45]], window: [[0.1, 1.3, 0.6], [0, 1.3, -2.0]], door: [[-0.2, 1.3, -0.7], [0.1, 1.2, 1.6]], corridor: [[0.3, 1.35, D / 2 + 0.6], [-7, 0.9, D / 2 + 0.6]], spell: [[0.45, 1.5, 1.0], [-0.1, 1.2, -0.9]], friends: [[0.0, 1.55, 1.0], [0, 0.85, -0.35]] },
  };
}

// ============================================================== 4. Lake Inkwell, by lantern-boat
const DECK = -0.2;   // the boat's floor, a little below the waterline
function makeBoat(col = '#ffcf7a', lit = 0.6) {
  const g = new THREE.Group(), hullW = std('#ffffff', TX.wood({ color: '#6a4426', planks: 5, seed: 71 }));
  const hull = mesh(g, new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std(0xffffff, { map: hullW.map, normalMap: hullW.normalMap, side: THREE.DoubleSide, roughness: 0.7 }), 0, 0.22, 0); hull.scale.set(0.85, 0.55, 2.1);
  const rim = mesh(g, new THREE.TorusGeometry(1, 0.05, 8, 40), std('#3a2414'), 0, 0.22, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(0.85, 2.1, 1);
  for (const z of [-0.75, 0.25, 1.15]) box(g, 1.5 - Math.abs(z) * 0.3, 0.05, 0.3, std('#7a5232'), 0, 0.05, z);
  // dark water just under the keel, so the hole lake() cuts for the hull never shows sky at its edge
  const under = mesh(g, new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x070c18 }), 0, -0.36, 0); under.rotation.x = -Math.PI / 2; under.scale.set(1.15, 2.5, 1); under.castShadow = under.receiveShadow = false;
  // a dry plank floor for everyone's feet
  const deck = mesh(g, new THREE.CircleGeometry(1, 40), std('#ffffff', TX.wood({ color: '#7a5232', planks: 6, seed: 73 })), 0, DECK, 0); deck.rotation.x = -Math.PI / 2; deck.scale.set(0.56, 1.38, 1); deck.castShadow = false;
  const prow = mesh(g, new THREE.ConeGeometry(0.08, 0.6, 8), std('#3a2414'), 0, 0.45, -2.05); prow.rotation.x = -0.5;
  cyl(g, 0.025, 0.03, 1.5, std('#3a2414'), 0, 0.95, -1.75, 8); box(g, 0.35, 0.03, 0.03, std('#3a2414'), 0, 1.68, -1.75).rotation.y = Math.PI / 2;
  const ln = makeLantern(col, true, 6, 12); ln.position.set(0, 1.35, -1.98); g.add(ln); ln.userData.set(lit);
  g.userData = { lantern: ln, ph: rnd() * 6 };
  g.tick = (dt, t) => { const p = g.userData.ph; g.position.y = Math.sin(t * 1.1 + p) * 0.05; g.rotation.z = Math.sin(t * 0.9 + p) * 0.03; g.rotation.x = Math.sin(t * 0.7 + p) * 0.02; ln.rotation.x = -g.rotation.x * 2; ln.tick(dt, t); };
  return g;
}
function makeCastle() {
  const g = new THREE.Group(), stoneT = TX.stone({ color: '#5a5668', rows: 8, repeat: [3, 4], seed: 81, strength: 3 });
  const st = std(0xffffff, { map: stoneT.map, normalMap: stoneT.normalMap, roughness: 0.9 }), roof = std('#2e2450', { roughness: 0.6, metalness: 0.2 });
  const winTex = paint(128, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) if (rnd() < 0.55) { x.fillStyle = rnd() < 0.8 ? '#ffc86a' : '#b8a0ff'; x.fillRect(10 + i * 30, 10 + j * 31, 10, 16); x.beginPath(); x.arc(15 + i * 30, 10 + j * 31, 5, Math.PI, 0); x.fill(); } });
  winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
  const wins = [];   // additive windows ignore fog (they would add the fog colour), so the lake fades them by hand
  const win = (r) => { const m = new THREE.MeshBasicMaterial({ map: winTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffffff, fog: false }); wins.push(m); return m; };
  // the island: a lumpy dark rock
  const isl = mesh(g, new THREE.CylinderGeometry(26, 34, 8, 24, 3), std('#1a1a22', { roughness: 1 }), 0, 0, 0); const ip = isl.geometry.attributes.position; for (let i = 0; i < ip.count; i++) if (ip.getY(i) > -3.9) { ip.setX(i, ip.getX(i) * (0.9 + rnd() * 0.2)); ip.setZ(i, ip.getZ(i) * (0.9 + rnd() * 0.2)); ip.setY(i, ip.getY(i) + rnd() * 2); } isl.geometry.computeVertexNormals();
  function tower(x, z, r, h, roofH) { cyl(g, r, r * 1.08, h, st, x, 4 + h / 2, z, 18); const w = mesh(g, new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.8, 18, 1, true), win(), x, 4 + h * 0.48, z); w.material.map = winTex.clone(); w.material.map.repeat.set(3, Math.max(1, h / 8)); w.material.map.needsUpdate = true; w.castShadow = false;
    mesh(g, new THREE.ConeGeometry(r * 1.3, roofH, 18), roof, x, 4 + h + roofH / 2, z); const fl = mesh(g, new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), x, 4 + h + roofH + 0.4, z); fl.castShadow = false; }
  // the great hall, walls and towers
  box(g, 24, 14, 12, st, 0, 11, 0); const fw = mesh(g, new THREE.PlaneGeometry(22, 11), win(), 0, 11, 6.05); fw.material.map = winTex.clone(); fw.material.map.repeat.set(5, 3); fw.castShadow = false;
  mesh(g, new THREE.CylinderGeometry(0.1, 8.5, 9, 4), roof, 0, 22.5, 0).rotation.y = Math.PI / 4;
  const rose = mesh(g, new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: 0xc8a0ff }), 0, 15.5, 6.1); rose.castShadow = false;
  tower(-14, 2, 3.2, 26, 9); tower(14, 2, 3.2, 22, 8); tower(-8, -8, 2.4, 34, 10); tower(9, -7, 2.2, 30, 9); tower(0, -12, 3.6, 44, 13);   // the tallest is the Astronomy tower
  tower(-20, 10, 1.8, 14, 6); tower(20, 9, 1.8, 16, 6);
  for (const [x, z, w, ry] of [[-17, 9, 8, 0.4], [17, 9, 8, -0.4]]) box(g, w, 8, 2, st, x, 8, z, ry);
  const glow = new THREE.PointLight(0xffc870, 60, 120, 1.2); glow.position.set(0, 14, 16); g.add(glow); g.userData.glow = glow;
  g.userData.wins = wins;
  return g;
}
function lake() {
  const g = new THREE.Group();
  // sky dome with stars, a big moon, and the Lanternfell mountains
  const skyT = paint(1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04061a'); gr.addColorStop(0.45, '#0e1840'); gr.addColorStop(0.5, '#2a2a58'); gr.addColorStop(1, '#0a0c20'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 1400; k++) { x.fillStyle = `rgba(255,255,${220 + rnd() * 35},${0.25 + rnd() * 0.75})`; const s = rnd() < 0.06 ? 2.2 : 1.2; x.fillRect(rnd() * w, rnd() * h * 0.47, s, s); }
    x.fillStyle = 'rgba(190,170,255,0.06)'; for (let k = 0; k < 40; k++) { x.beginPath(); x.ellipse(rnd() * w, 60 + rnd() * 120, 80, 20, 0.3, 0, 7); x.fill(); } });
  const sky = mesh(g, new THREE.SphereGeometry(190, 40, 20), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(255,250,230,1)', 'rgba(200,210,255,0.3)'), fog: false, transparent: true, depthWrite: false })); moon.position.set(-40, 60, -150); moon.scale.set(40, 40, 1); g.add(moon);
  const mtM = std('#121628', { roughness: 1 }), snow = std('#8a92b8', { roughness: 1 });
  for (let k = 0; k < 22; k++) { const a = -Math.PI * 0.95 + k / 21 * Math.PI * 0.9 - Math.PI * 0.05, r = 140 + rnd() * 25, hh = 40 + rnd() * 45, rr = 30 + rnd() * 25, x = Math.cos(a) * r, z = Math.sin(a) * r;
    mesh(g, new THREE.ConeGeometry(rr, hh, 7), mtM, x, hh / 2 - 6, z).castShadow = false; mesh(g, new THREE.ConeGeometry(rr * 0.3, hh * 0.3, 7), snow, x, hh * 0.85 - 6, z).castShadow = false; }
  // the water: dark, glinting, slowly moving
  const nT = paint(256, 256, (x, w, h) => { x.fillStyle = 'rgb(128,128,255)'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { const v = 100 + rnd() * 56; x.fillStyle = `rgba(${v},${256 - v},255,0.35)`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 14, 2 + rnd() * 3, 0, 0, 7); x.fill(); } }, [40, 40]);
  nT.colorSpace = THREE.NoColorSpace;
  const waterM = new THREE.MeshStandardMaterial({ color: 0x0c1830, roughness: 0.3, metalness: 0.5, normalMap: nT, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.06 });   // the indoor studio environment would mirror as blobs on the lake
  const water = mesh(g, new THREE.PlaneGeometry(400, 400), waterM, 0, 0, 0); water.rotation.x = -Math.PI / 2; water.castShadow = false;
  // The lake is one flat plane, so it would show through inside every hull as if the boats were flooding.
  // Cut each boat's waterline oval out of it. holes = (x, z, cos, sin) per boat, refreshed every frame.
  const holes = Array.from({ length: 7 }, () => new THREE.Vector4(0, 999, 1, 0));
  waterM.onBeforeCompile = sh => { sh.uniforms.holes = { value: holes };
    sh.vertexShader = 'varying vec3 vLakeP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLakeP = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vLakeP;\nuniform vec4 holes[7];\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  for (int i = 0; i < 7; i++) { vec2 d = vLakeP.xz - holes[i].xy; d = vec2(d.x * holes[i].z - d.y * holes[i].w, d.x * holes[i].w + d.y * holes[i].z) / vec2(0.83, 2.05); if (dot(d, d) < 1.0) discard; }`); };
  const glintT = paint(64, 512, (x, w, h) => { for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(255,250,225,${rnd() * 0.6})`; const y = rnd() * h; x.fillRect(w / 2 + (rnd() - 0.5) * w * (0.3 + y / h * 0.7), y, 3 + rnd() * 6, 1.5); } });
  const glint = mesh(g, new THREE.PlaneGeometry(16, 150), new THREE.MeshBasicMaterial({ map: glintT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.6 }), -14, 0.02, -75); glint.rotation.x = -Math.PI / 2; glint.rotation.z = -0.26; glint.castShadow = false; glint.visible = false;   // read as a hard line from boat height
  g.add(new THREE.HemisphereLight(0x5a6aa8, 0x0a0a14, 0.55));
  const moonL = new THREE.DirectionalLight(0xb0c0ff, 1.0); moonL.position.set(-20, 30, -60); moonL.target.position.set(0, 0, 0); g.add(moonL, moonL.target);
  moonL.castShadow = true; moonL.shadow.mapSize.set(1024, 1024); const mc = moonL.shadow.camera; mc.left = mc.bottom = -6; mc.right = mc.top = 6; mc.far = 120; moonL.shadow.bias = -0.0005;
  // the castle, far across the water
  const castle = makeCastle(); castle.position.set(0, -2, -110); g.add(castle);
  // Wren's boat, and a line of other boats ahead
  const boat = makeBoat('#ffcf7a', 0.45); g.add(boat);
  const others = []; for (let k = 0; k < 6; k++) { const b = makeBoat(['#ffcf7a', '#9fe0ff', '#ffb46a', '#c79bff', '#a8e08a', '#ffcf7a'][k], 0.8); b.position.set((k % 2 ? 1 : -1) * (5 + k * 1.5), 0, -10 - k * 9); b.rotation.y = (rnd() - 0.5) * 0.3; g.add(b); others.push(b); }
  // mist hanging on the water
  const pt = puffTex(), mist = [];
  for (let k = 0; k < 40; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, color: 0x8a96c0, transparent: true, depthWrite: false, opacity: 0.35 })); s.position.set((rnd() - 0.5) * 60, 0.8 + rnd() * 2, -5 - rnd() * 60); const sz = 10 + rnd() * 14; s.scale.set(sz, sz * 0.35, 1); s.userData.v = 0.3 + rnd() * 0.4; g.add(s); mist.push(s); }
  const L = { fog: 1, glide: 0.6 };
  return {
    g, boat, others, castle, L,
    tick: (dt, t) => {
      nT.offset.y -= dt * 0.012 * (1 + L.glide); nT.offset.x += dt * 0.004; glintT.offset.y -= dt * 0.03;
      boat.tick(dt, t); others.forEach(b => { b.tick(dt, t); b.position.z += dt * L.glide * 0.15; });
      [boat, ...others].forEach((b, i) => holes[i].set(b.position.x, b.position.z, Math.cos(b.rotation.y), Math.sin(b.rotation.y)));
      mist.forEach(s => { s.position.x += s.userData.v * dt; if (s.position.x > 30) s.position.x = -30; s.material.opacity = 0.35 * L.fog; });
      castle.position.z = Math.min(-55, castle.position.z + dt * L.glide * 0.9);
      { const f = g.parent && g.parent.fog, d = castle.position.length() + 4;
        const k = f && f.density ? Math.exp(-((f.density * d) ** 2)) : 1; for (const m of castle.userData.wins) m.opacity = k; castle.userData.glow.intensity = 60 * k; }
    },
    spots: { wren: [-0.3, 0.05, -0.75, Math.PI], ada: [0.3, 0.05, -0.75, Math.PI], theo: [-0.3, 0.05, 0.25, Math.PI], mibs: [0.3, 0.05, 0.25, Math.PI], stand: [0, DECK, -1.15, Math.PI] },
    shots: { open: [[4.2, 2.4, 4.5], [0, 0.8, -1.5]], faces: [[1.25, 1.25, -2.5], [-0.15, 0.62, -0.3]], wren: [[0.15, 1.15, -2.2], [-0.3, 0.95, -0.75]], castle: [[0.8, 1.6, 2.4], [0, 8, -60]], lantern: [[0.9, 1.5, -0.2], [0, 1.35, -1.98]], spell: [[1.2, 1.6, 1.3], [0, 1.4, -3.5]], whale: [[2.6, 1.6, 1.6], [5, 0.8, -4]], wide: [[9, 5, 8], [0, 2, -25]] },
  };
}

export function buildRooms1() { return { library: library(), platform: platform(), compartment: compartment(), lake: lake() }; }

// single rooms, for pages that only need one or two of them (the Ending's train home)
export { platform as platformRoom, compartment as compartmentRoom };
