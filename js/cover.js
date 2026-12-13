// The cover of the book: the first page everyone sees.
// The Silent Door stands alone under the stars, light leaking around its edges and letters drifting out, with Wren
// and Comma in front of it. A new reader gets "Open the Book" (the Prologue); a returning reader gets "Continue".
// The same arched door, stars and quill are on the Home Screen icon.
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeVRMPerson } from './vrm.js?v=32';
import { makeSpellUI } from './spell.js?v=22';
import { WORDS } from './block.js';
import { makeQuill } from './hall.js';
import { makeInkpup } from './creatures.js?v=2';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
document.body.classList.add('cover'); $('hud').classList.add('hide');
const css = document.createElement('style');
css.textContent = `
  body.cover #title { pointer-events: none; display: block; background: linear-gradient(rgba(7,5,18,.55), transparent 36%, transparent 74%, rgba(5,4,12,.8)); transition: opacity .9s; }
  body.cover #title .top { position: absolute; left: 0; right: 0; top: calc(max(12px, env(safe-area-inset-top)) + 4.2vh); text-align: center; padding: 0 20px; }
  body.cover #title h1 { font-size: clamp(50px, min(11vw, 15vh), 128px); margin-top: 8px; }
  body.cover #title h2 { font-size: clamp(25px, min(4.4vw, 5.6vh), 48px); margin: 2px 0 0; text-shadow: 0 2px 14px #000; }
  body.cover #title .btns { position: absolute; left: 0; right: 0; bottom: max(20px, env(safe-area-inset-bottom)); pointer-events: none; }
  body.cover #title .btn { pointer-events: auto; } body.cover #mHome, body.cover #meter { display: none !important; }
  @media (max-width: 940px) { body.cover #title .btns { bottom: calc(max(22px, env(safe-area-inset-bottom)) + 66px); } body.cover #title .series { letter-spacing: .3em; font-size: 13px; } body.cover #title .top { top: calc(max(12px, env(safe-area-inset-top)) + 64px); } }
  body.cover #trackBtn, body.cover #musicBtn { z-index: 21; } body.cover.leaving #trackBtn, body.cover.leaving #musicBtn, body.cover.leaving #menuBar { opacity: 0; transition: opacity .6s; pointer-events: none; }
  #flood { position: fixed; inset: 0; z-index: 40; pointer-events: none; opacity: 0; background: radial-gradient(ellipse at 50% 58%, #fff 0, #dfe6ff 45%, #b9c4f4 100%); }`;
document.head.appendChild(css);
$('title').innerHTML = `<div class="top"><div class="series">THE WREN ASHBY BOOKS · ONE</div><h1>Wren Ashby</h1><h2>and the Silent Door</h2></div><div class="btns"></div>`;
const flood = document.createElement('div'); flood.id = 'flood'; document.body.append(flood);

const E = makeEngine($('c')), { scene, camera } = E;
makeSpellUI(WORDS, null);   // wires up the Word Tracker
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const rnd = TX.rng(77), ticks = [];

// ---------------------------------------------------------------- the night
{ const c = document.createElement('canvas'); c.width = 8; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#0d0828'); g.addColorStop(0.42, '#1d1248'); g.addColorStop(0.52, '#33246a'); g.addColorStop(0.6, '#0c0820'); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; add(scene, new THREE.SphereGeometry(120, 32, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })).castShadow = false; }
const glow = TX.glowSprite('rgba(255,255,255,1)', 'rgba(210,215,255,0.45)');
for (const [n, size] of [[520, 0.75], [70, 2.1]]) { const p = []; for (let k = 0; k < n; k++) { const a = (rnd() - 0.5) * 2.6, r = 85; p.push(Math.sin(a) * r, 2 + Math.pow(rnd(), 0.8) * 62, -Math.cos(a) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.PointsMaterial({ map: glow, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: 0xeeeaff });
  scene.add(new THREE.Points(g, m)); if (size > 1) ticks.push((dt, t) => { m.opacity = 0.75 + Math.sin(t * 1.3) * 0.25; }); }

// ---------------------------------------------------------------- the Silent Door, in its arch of old stone
const W2 = 0.98, SPRING = 1.72;   // half the door's width, and the height where the arch begins
const arch = (w, sp, y0 = 0) => { const s = new THREE.Shape(); s.moveTo(-w, y0); s.lineTo(-w, sp); s.absarc(0, sp, w, Math.PI, 0, true); s.lineTo(w, y0); s.closePath(); return s; };
const gate = new THREE.Group(); gate.position.set(0, 0.3, -1.1); scene.add(gate);
const stoneM = ['#6f6784', '#645c78', '#7a728e'].map((c, i) => std(new THREE.Color(1.75, 1.7, 1.9), TX.stone({ color: c, rows: 2, repeat: [1, 1], seed: 91 + i, strength: 1.4 })));
const oneBlock = (g, i) => { g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, 0.1 + (p.getX(k) - b.min.x + (p.getZ(k) - b.min.z) * 0.3) / (b.max.x - b.min.x + 0.3) * 0.16, 0.06 + (i % 2) * 0.5 + (p.getY(k) - b.min.y) / (b.max.y - b.min.y) * 0.36); return g; };   // no mortar line may cross a single stone
for (const s of [-1, 1]) for (let k = 0; k < 4; k++) add(gate, oneBlock(new THREE.BoxGeometry(0.43, 0.415, 0.6), k + (s > 0 ? 1 : 0)), stoneM[(k + (s > 0 ? 1 : 0)) % 3], s * (W2 + 0.26), 0.215 + k * 0.43, 0);
for (let k = 0; k < 9; k++) { const a0 = Math.PI * k / 9 + 0.012, a1 = Math.PI * (k + 1) / 9 - 0.012, r0 = W2 + 0.045, r1 = W2 + (k === 4 ? 0.6 : 0.475), s = new THREE.Shape();
  s.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: k === 4 ? 0.68 : 0.6, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 5 }); add(gate, oneBlock(g, k), stoneM[k % 3], 0, SPRING, k === 4 ? -0.34 : -0.3); }
const lightM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.65, 2.3) });
add(gate, new THREE.ShapeGeometry(arch(W2 + 0.06, SPRING), 32), lightM, 0, 0, 0.06).castShadow = false;
const doorG = new THREE.ExtrudeGeometry(arch(W2 - 0.035, SPRING, 0.05), { depth: 0.07, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 32 });
const leaf = add(gate, doorG, std('#8d88a6', { roughness: 0.7 }), 0, 0, 0);
for (const s of [-1, 1]) { const p = new THREE.Shape(); const a = 0.12, b = W2 - 0.16;   // a raised panel either side of the middle
  p.moveTo(s * a, 0.22); p.lineTo(s * b, 0.22); p.lineTo(s * b, SPRING); const r = b, a1 = Math.acos(a / r); for (let k = 1; k <= 14; k++) { const q = a1 * k / 14; p.lineTo(s * Math.cos(q) * r, SPRING + Math.sin(q) * r); } p.closePath();
  add(gate, new THREE.ExtrudeGeometry(p, { depth: 0.02, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), std('#9a95b4', { roughness: 0.65 }), 0, 0, 0.08); }
const slit = add(gate, new THREE.PlaneGeometry(0.034, SPRING + W2 - 0.05), lightM, 0, (SPRING + W2) / 2, 0.093); slit.castShadow = false;
{ // a soft bloom of light along the edges and the middle, painted once (a blurred outline)
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d'), S = 512 / 3.2, X = v => 256 + v * S, Y = v => 640 - (v + 0.35) * S; x.strokeStyle = '#b4c0ff'; x.lineJoin = 'round';
  for (let w = 92; w > 8; w -= 2) { x.lineWidth = w; x.globalAlpha = 0.004 + 0.022 * (1 - w / 92); x.beginPath(); x.moveTo(X(-W2), Y(0)); x.lineTo(X(-W2), Y(SPRING)); x.arc(X(0), Y(SPRING), W2 * S, Math.PI, 0); x.lineTo(X(W2), Y(0)); x.stroke(); x.beginPath(); x.moveTo(X(0), Y(0.05)); x.lineTo(X(0), Y(SPRING + W2)); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); const pl = add(gate, new THREE.PlaneGeometry(3.2, 4), m, 0, 2 - 0.35, 0.34); pl.castShadow = pl.receiveShadow = false;
  ticks.push((dt, t2) => { m.opacity = 0.8 + Math.sin(t2 * 1.1) * 0.2; }); }
const ring = add(gate, new THREE.TorusGeometry(0.17, 0.024, 12, 40), std('#cfc4ec', { metalness: 0.7, roughness: 0.3 }), 0, 1.55, 0.13); add(gate, new THREE.CircleGeometry(0.06, 24), lightM, 0, 1.55, 0.135).castShadow = false;
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(190,195,255,0.8)', 'rgba(130,110,230,0.32)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.set(9.5, 10, 1); halo.position.set(0, 1.7, -0.8); gate.add(halo);

// steps and a round stone platform, lost in mist at its edges
const flag = std('#ffffff', TX.stone({ color: '#4c4562', color2: '#5e5678', rows: 5, repeat: [4, 4], seed: 55, strength: 2.5 }));
const flat = add(scene, new THREE.CircleGeometry(40, 64), flag); flat.rotation.x = -Math.PI / 2; flat.castShadow = false; flag.map && (flag.map.repeat.set(26, 26)); flag.normalMap && flag.normalMap.repeat.set(26, 26); flag.roughnessMap && flag.roughnessMap.repeat.set(26, 26);
add(scene, new THREE.BoxGeometry(3.5, 0.15, 1.5), std('#645c78', { roughness: 0.95 }), 0, 0.075, -1.0); add(scene, new THREE.BoxGeometry(3.0, 0.15, 1.15), std('#716988', { roughness: 0.95 }), 0, 0.225, -1.08);
scene.fog = new THREE.FogExp2(0x150e34, 0.075);
{ // light spilling down the steps and across the stones
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 0, 4, 128, 0, 250); g.addColorStop(0, 'rgba(190,205,255,.75)'); g.addColorStop(0.5, 'rgba(140,140,255,.2)'); g.addColorStop(1, 'rgba(120,120,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const p = add(scene, new THREE.PlaneGeometry(6, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false }), 0, 0.012, 1.85); p.rotation.x = -Math.PI / 2; p.castShadow = false; }
for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x5a4aa8, transparent: true, depthWrite: false, opacity: 0.16 })), x0 = (rnd() - 0.5) * 16; s.position.set(x0, 0.25 + rnd() * 0.5, -3 - rnd() * 7); s.scale.set(6 + rnd() * 5, 1.6 + rnd(), 1); scene.add(s); const v = rnd() * 6; ticks.push((dt, t) => { s.position.x = x0 + Math.sin(t * 0.12 + v) * 1.2; }); }

// letters slip out around the door and drift up among the stars
const letters = []; for (let k = 0; k < 26; k++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glyph('abcdefghijklmnopqrstuvwxyz'[k]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: k % 3 ? 0xcfd8ff : 0xffe2a0, fog: false })); scene.add(m); letters.push({ m, life: rnd() * 9, span: 8 + rnd() * 4, a: 0, seed: rnd() * 6 }); }
function launch(o) { o.a = (o.seed * 7.3 + performance.now() / 900) % Math.PI; o.x = Math.cos(o.a) * 1.0; o.y = 1.9 + Math.sin(o.a) * 1.0; if (rnd() < 0.4) { o.x = Math.sign(o.x) * 1.0; o.y = 0.5 + rnd() * 1.5; } o.out = 0.5 + rnd() * 1.5; o.up = 0.6 + rnd() * 1.6; o.size = 0.16 + rnd() * 0.14; }
letters.forEach(launch);
ticks.push((dt, t) => letters.forEach(o => { o.life += dt; if (o.life > o.span) { o.life = 0; launch(o); } const k = o.life / o.span, s = Math.sign(o.x) || 1;
  o.m.position.set(o.x + s * o.out * k + Math.sin(t * 0.8 + o.seed) * 0.12, o.y + o.up * k * k + 0.25 * k, -0.95 + k * 0.5); o.m.scale.setScalar(o.size * (0.6 + k * 0.6)); o.m.material.opacity = Math.min(1, k * 5) * (1 - k) * 0.95; o.m.material.rotation = Math.sin(t * 0.5 + o.seed) * 0.35; }));

// ---------------------------------------------------------------- Wren and Comma
$('loading').textContent = 'Opening the cover...';
const wren = await makeVRMPerson('assets/vrm/wren.vrm?v=2', { smile: 0.4 }); wren.position.set(-1.0, 0, 4.4); wren.rotation.y = 0.42; wren.userData.A.act = 'Spell_Simple_Idle_Loop'; wren.userData.A.look = -0.3; wren.userData.A.tilt = 0.28; wren.userData.A.face = { happy: 0.22, surprised: 0.12 }; scene.add(wren); if (wren.userData.vrm.lookAt) wren.userData.vrm.lookAt.target = camera;
// her quill: held like a wand, always turned so the feather faces the reader (edge-on, a flat feather disappears)
const quill = makeQuill(0.21), hand = wren.userData.vrm.humanoid.getRawBoneNode('leftHand'), hp = new THREE.Vector3(); scene.add(quill);
const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(255,250,225,1)', 'rgba(255,205,110,0.5)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); spark.position.set(0, 1.5, -0.05); quill.add(spark);
const comma = makeInkpup('#2a1c50'); comma.position.set(1.05, 0.02, 3.9); comma.rotation.y = -0.45; comma.scale.setScalar(1.15); scene.add(comma);

scene.add(new THREE.HemisphereLight(0xb0a8f0, 0x2a2048, 0.6));
const key = new THREE.DirectionalLight(0xffdcb8, 1.15); key.position.set(-3, 4.5, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); { const c = key.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; c.far = 24; } key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; scene.add(key);
const rim = new THREE.DirectionalLight(0xa8b8ff, 1.6); rim.position.set(0.5, 3, -5); scene.add(rim);
const doorL = new THREE.PointLight(0xaebcff, 8, 9, 1.4); doorL.position.set(0, 1.7, 1.0); scene.add(doorL);
E.bloom.threshold = 0.97; E.bloom.strength = 0.42; scene.environmentIntensity = 0.2;

// ---------------------------------------------------------------- the camera frames the door between the title and the buttons, at any shape of screen
const EYE = 0.9; camera.fov = 34; let push = 0, mx = 0, my = 0, H = 6, D = 10;
function frame() { const a = innerWidth / innerHeight, narrow = innerWidth <= 940, band = narrow ? 0.48 : 0.53; H = Math.max(3.35 / band, 3.5 / a); D = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  const c = (narrow ? 0.5 - 0.2 : 0.5 - 0.115) * H;   // the world height that sits at mid-screen
  camera.setViewOffset(innerWidth, innerHeight, 0, -(c - EYE) / H * innerHeight, innerWidth, innerHeight);
  const half = z => (D - z) * Math.tan(camera.fov * Math.PI / 360) * a;   // keep both of them on screen, clear of the button
  wren.position.x = -Math.min(1.02, half(4.4) * 0.6); comma.position.x = Math.min(1.0, half(3.9) * 0.62); }
addEventListener('resize', frame); frame();
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
let px = 0, py = 0;
E.onUpdate((dt, t) => {
  ticks.forEach(f => f(dt, t)); wren.tick(dt, t); comma.tick?.(dt, t);
  const b = 1 + Math.sin(t * 1.1) * 0.12 + push * 1.6; lightM.color.setRGB(1.5 * b, 1.65 * b, 2.3 * b); doorL.intensity = 8 * b; halo.material.opacity = Math.min(1, 0.72 * b); ring.rotation.z = t * 0.15;
  hand.getWorldPosition(hp); quill.position.set(hp.x + 0.1, hp.y + 0.16, hp.z + 0.05); quill.rotation.set(0, 0.15, -0.5 + Math.sin(t * 1.4) * 0.05); spark.scale.setScalar(2.2 + Math.sin(t * 5) * 0.4);
  px += (mx - px) * Math.min(1, dt * 2); py += (my - py) * Math.min(1, dt * 2);
  camera.position.set(Math.sin(t * 0.16) * 0.22 + px * 0.5, EYE - py * 0.15, D - push * D * 0.35 - 0.2); camera.lookAt(0, EYE, -0.6);
  $('perf').textContent = '';
});

// ---------------------------------------------------------------- the buttons
const menu = window.__menu, from = menu.resume(), btns = $('title').querySelector('.btns');
btns.innerHTML = `<button class="btn" id="start">${from.label}</button>`;
$('start').onclick = () => {   // the door brightens, the reader is drawn in, and the page turns white
  $('start').disabled = true; document.body.classList.add('leaving'); $('title').classList.add('gone'); wren.userData.A.face = { surprised: 0.4, happy: 0.5 };
  const t0 = performance.now(); (function go() { const k = Math.min(1, (performance.now() - t0) / 1500); push = k * k * (3 - 2 * k); flood.style.opacity = Math.max(0, (k - 0.45) / 0.55); if (k < 1) requestAnimationFrame(go); else menu.go(from.hash); })();
};
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });   // coming back with the browser's Back button
music.cue('theme');
$('loading').remove();
window.__COV = { E, wren, comma, frame };
