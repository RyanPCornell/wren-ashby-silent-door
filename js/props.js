// Prologue props, all built in code: Pudding the calico cat, Gus's hat (which becomes a mouse),
// a rain of wrapped candy, Dad's over-eager bread, and the paper crane from Quillmoor.
import * as THREE from 'three';
import { paint } from './rooms.js?v=13';

const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o));
function add(p, geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; }
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);

// ------------------------------------------------------------------ sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
export const SND = {
  meow() { tone(620, 0, 0.18, 'triangle', 0.08, 900); tone(900, 0.16, 0.4, 'triangle', 0.08, 520); },
  purr() { for (let k = 0; k < 8; k++) tone(55, k * 0.12, 0.1, 'sawtooth', 0.04); },
  squeak() { tone(2200, 0, 0.08, 'sine', 0.06, 3200); tone(2600, 0.1, 0.07, 'sine', 0.05, 3400); },
  magic() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.9, 'triangle', 0.05)); },
  bonk() { tone(180, 0, 0.25, 'sine', 0.2, 90); },
  pop() { tone(500, 0, 0.08, 'sine', 0.06, 1200); },
  whoosh() { tone(300, 0, 0.6, 'sawtooth', 0.02, 1200); },
  rise() { tone(220, 0, 1.6, 'sine', 0.06, 660); tone(330, 0.2, 1.4, 'triangle', 0.03, 990); },
  flap() { tone(140, 0, 0.06, 'square', 0.02, 90); },
  ding() { tone(1568, 0, 1.2, 'sine', 0.1); tone(3136, 0, 0.6, 'sine', 0.03); },
};

// ------------------------------------------------------------------ Pudding, a fluffy calico cat
export function makeCat() {
  const coat = paint(256, 256, (x, w, h) => { x.fillStyle = '#fbf6ee'; x.fillRect(0, 0, w, h);
    const blob = (c, cx, cy, r) => { x.fillStyle = c; x.beginPath(); for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2, rr = r * (0.75 + 0.25 * Math.sin(a * 3 + cx)); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
    blob('#e08a3a', 60, 80, 46); blob('#2a2220', 170, 60, 40); blob('#e08a3a', 200, 170, 44); blob('#2a2220', 80, 190, 30); blob('#e08a3a', 130, 230, 26);
    for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 3); } });
  const fur = std('#ffffff', { map: coat, roughness: 1 }), white = std('#fbf6ee', { roughness: 1 }), orange = std('#e08a3a', { roughness: 1 }), dark = std('#2a2220', { roughness: 1 });
  const cat = new THREE.Group(), body = new THREE.Group(); cat.add(body);
  const torso = add(body, new THREE.SphereGeometry(0.16, 28, 20), fur, 0, 0.17, 0); torso.scale.set(0.95, 0.9, 1.35);
  add(body, new THREE.SphereGeometry(0.1, 20, 14), white, 0, 0.17, 0.13).scale.set(1, 1.05, 0.8);           // fluffy white chest
  const head = new THREE.Group(); head.position.set(0, 0.32, 0.17); body.add(head);
  add(head, new THREE.SphereGeometry(0.11, 28, 20), fur).scale.set(1.12, 0.95, 0.95);
  add(head, new THREE.SphereGeometry(0.05, 16, 12), white, 0, -0.035, 0.075).scale.set(1.3, 0.8, 0.8);       // muzzle
  for (const s of [-1, 1]) {
    const ear = add(head, new THREE.ConeGeometry(0.045, 0.085, 4), s < 0 ? orange : dark, s * 0.068, 0.09, -0.005); ear.rotation.set(-0.15, Math.PI / 4, s * -0.35);
    add(head, new THREE.ConeGeometry(0.028, 0.055, 4), std('#f2a8b0'), s * 0.066, 0.085, 0.008).rotation.set(-0.15, Math.PI / 4, s * -0.35);
    const eye = add(head, new THREE.SphereGeometry(0.026, 16, 12), std('#c8d84a', { roughness: 0.15, emissive: 0x223300, emissiveIntensity: 0.4 }), s * 0.045, 0.015, 0.085); eye.scale.set(1, 1.1, 0.6);
    add(head, new THREE.SphereGeometry(0.012, 10, 8), std('#0a0a0a', { roughness: 0.1 }), s * 0.047, 0.015, 0.1).scale.set(0.5, 1.2, 0.4);
    add(head, new THREE.SphereGeometry(0.005, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), s * 0.04, 0.025, 0.104);
    for (let k = 0; k < 3; k++) { const wk = add(head, new THREE.CylinderGeometry(0.0015, 0.0015, 0.13, 3), std('#ffffff'), s * 0.09, -0.03 + k * 0.012, 0.09); wk.rotation.z = Math.PI / 2 + s * (k - 1) * 0.15; wk.castShadow = false; }
  }
  add(head, new THREE.SphereGeometry(0.012, 10, 8), std('#e07a8a', { roughness: 0.4 }), 0, -0.012, 0.118).scale.set(1.3, 0.8, 1);
  const legs = [];
  for (const [x, z] of [[-0.07, 0.12], [0.07, 0.12], [-0.08, -0.12], [0.08, -0.12]]) { const l = new THREE.Group(); l.position.set(x, 0.12, z); body.add(l); add(l, new THREE.CapsuleGeometry(0.035, 0.08, 4, 10), z > 0 ? white : fur, 0, -0.06, 0); add(l, new THREE.SphereGeometry(0.038, 12, 8), white, 0, -0.11, 0.01).scale.set(1, 0.6, 1.2); legs.push(l); }
  // a fluffy tail made of tapering segments
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.2); body.add(tail); const segs = [];
  let parent = tail; for (let k = 0; k < 6; k++) { const s = new THREE.Group(); s.position.set(0, 0, k ? -0.05 : 0); parent.add(s); add(s, new THREE.SphereGeometry(0.045 - k * 0.003, 12, 10), k > 3 ? dark : orange, 0, 0, -0.025).scale.set(1, 1, 1.4); segs.push(s); parent = s; }
  // state: idle | float
  const S = { mode: 'idle', t: 0, home: new THREE.Vector3(), float: 0, ceilY: 2.2, centre: new THREE.Vector3(), r: 0.8 };
  cat.userData = { S, head };
  cat.tick = (dt, t) => {
    S.t += dt;
    const breath = 1 + Math.sin(t * 2.2) * 0.02; torso.scale.set(0.95 * breath, 0.9 * breath, 1.35);
    segs.forEach((s, k) => { s.rotation.y = Math.sin(t * 1.8 - k * 0.5) * (S.mode === 'float' ? 0.35 : 0.18); s.rotation.x = k === 0 ? (S.mode === 'float' ? -0.2 : 0.6) : (S.mode === 'float' ? 0.05 : -0.12); });
    head.rotation.y = Math.sin(t * 0.5) * 0.3; head.rotation.z = Math.sin(t * 0.7) * 0.08;
    if (S.mode === 'float') {
      S.float = Math.min(1, S.float + dt * 0.35); const k = ease(S.float), a = S.t * 0.55;
      const target = new THREE.Vector3(S.centre.x + Math.cos(a) * S.r, S.ceilY + Math.sin(t * 2) * 0.05, S.centre.z + Math.sin(a) * S.r * 0.7);
      cat.position.lerpVectors(S.home, target, k); if (k < 1) cat.position.y = S.home.y + (target.y - S.home.y) * k;
      cat.rotation.y = -a + (k > 0.5 ? 0 : 0); body.rotation.z = Math.sin(t * 1.3) * 0.15; body.rotation.x = Math.sin(t * 0.9) * 0.1;
      legs.forEach((l, i) => l.rotation.x = Math.sin(t * 9 + i * Math.PI / 2 + (i > 1 ? Math.PI : 0)) * 0.7);    // doggy paddle
    } else if (S.mode === 'land') {
      S.float = Math.max(0, S.float - dt * 0.8); cat.position.lerp(S.home, 1 - Math.pow(0.02, dt)); body.rotation.set(0, 0, 0); legs.forEach(l => l.rotation.x *= 0.9);
    } else { legs.forEach(l => l.rotation.x = 0); body.rotation.set(0, 0, 0); }
  };
  return cat;
}

// ------------------------------------------------------------------ Gus's knit hat, which turns into a mouse
export function makeHat() {
  const knit = paint(128, 128, (x, w, h) => { x.fillStyle = '#6a7a8a'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 8) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i, 0, 3, h); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(i + 5, 0, 2, h); } x.fillStyle = '#c8303a'; x.fillRect(0, 84, w, 14); });
  const fuzz = std('#ffffff', { map: knit, roughness: 1 }), gray = std('#7a8696', { roughness: 1 }), pink = std('#f2a8b0', { roughness: 0.6 });
  const hat = new THREE.Group(), body = new THREE.Group(); hat.add(body);
  const dome = add(body, new THREE.SphereGeometry(0.15, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), fuzz); dome.material.side = THREE.DoubleSide;
  add(body, new THREE.TorusGeometry(0.148, 0.025, 10, 32), std('#5a6a7a', { roughness: 1 }), 0, 0.01, 0).rotation.x = Math.PI / 2;
  const pom = add(body, new THREE.SphereGeometry(0.045, 14, 10), std('#c8303a', { roughness: 1 }), 0, 0.16, 0);
  // the mouse parts start hidden (scale 0) and grow in
  const grow = [];
  const face = new THREE.Group(); face.position.set(0, 0.04, 0.14); body.add(face); grow.push(face);
  for (const s of [-1, 1]) { add(face, new THREE.SphereGeometry(0.018, 12, 10), std('#111', { roughness: 0.1 }), s * 0.05, 0.03, 0.01); add(face, new THREE.SphereGeometry(0.005, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), s * 0.045, 0.038, 0.026);
    const ear = add(face, new THREE.CircleGeometry(0.05, 20), pink, s * 0.1, 0.11, -0.06); ear.rotation.y = s * -0.4; ear.material = std('#f2a8b0', { side: THREE.DoubleSide });
    for (let k = 0; k < 3; k++) { const wk = add(face, new THREE.CylinderGeometry(0.0012, 0.0012, 0.14, 3), std('#222'), s * 0.07, -0.01 + k * 0.012, 0.03); wk.rotation.z = Math.PI / 2 + s * (k - 1) * 0.18; wk.castShadow = false; } }
  add(face, new THREE.SphereGeometry(0.016, 10, 8), pink, 0, -0.005, 0.035);
  const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.02, -0.14), new THREE.Vector3(0, 0.03, -0.25), new THREE.Vector3(0.06, 0.09, -0.32), new THREE.Vector3(0.02, 0.16, -0.36)]);
  const tail = add(body, new THREE.TubeGeometry(tailCurve, 20, 0.008, 6, false), pink); grow.push(tail);
  const feet = []; for (const [x, z] of [[-0.08, 0.08], [0.08, 0.08], [-0.08, -0.08], [0.08, -0.08]]) { const f = add(body, new THREE.SphereGeometry(0.022, 10, 8), pink, x, -0.005, z); f.scale.set(1, 0.6, 1.4); grow.push(f); feet.push(f); }
  grow.forEach(o => o.scale.multiplyScalar(0.0001));
  const base = grow.map(o => o.scale.clone().multiplyScalar(10000));
  const S = { mode: 'hat', g: 0, path: null, t: 0 };
  hat.userData = { S };
  hat.tick = (dt, t) => {
    if (S.mode === 'grow' || S.mode === 'run') { S.g = Math.min(1, S.g + dt * 0.9); grow.forEach((o, i) => o.scale.copy(base[i]).multiplyScalar(Math.max(0.0001, ease(S.g * 1.4 - i * 0.08)))); pom.scale.setScalar(1 - ease(S.g) * 0.4); }
    if (S.mode === 'grow') { body.rotation.z = Math.sin(t * 30) * 0.08 * S.g; body.position.y = Math.abs(Math.sin(t * 12)) * 0.02; }
    if (S.mode === 'run' && S.path) {
      S.t += dt; const u = Math.min(1, S.t / S.dur), p = S.path.getPointAt(u), q = S.path.getTangentAt(Math.min(0.999, u));
      hat.position.copy(p); hat.position.y += Math.abs(Math.sin(S.t * 22)) * 0.03; hat.rotation.y = Math.atan2(q.x, q.z);
      feet.forEach((f, i) => f.position.y = -0.005 + Math.max(0, Math.sin(S.t * 30 + i * 1.6)) * 0.02); body.rotation.z = Math.sin(S.t * 30) * 0.05;
      if (u >= 1) { S.mode = 'gone'; hat.visible = false; }
    }
  };
  return hat;
}

// ------------------------------------------------------------------ a rain of wrapped candies (one instanced mesh per shape)
export function makeCandyRain(scene, area, n = 220) {
  const cols = [0xe0405a, 0xf2c94c, 0x5ac0e8, 0x8ac04a, 0xb07ae0, 0xff8a3a, 0xffffff];
  const mid = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 14, 10), std('#ffffff', { roughness: 0.25, metalness: 0.1 }), n);
  const ends = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.05, 8), std('#ffffff', { roughness: 0.3, transparent: true, opacity: 0.9 }), n * 2);
  mid.castShadow = true; scene.add(mid, ends);
  const P = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), sv = new THREE.Vector3(1.8, 1, 1);
  for (let i = 0; i < n; i++) {
    const c = new THREE.Color(cols[i % cols.length]); mid.setColorAt(i, c); ends.setColorAt(i * 2, c); ends.setColorAt(i * 2 + 1, c);
    P.push({ p: new THREE.Vector3(area.x0 + Math.random() * (area.x1 - area.x0), area.top + Math.random() * 6, area.z0 + Math.random() * (area.z1 - area.z0)), v: new THREE.Vector3(0, -1 - Math.random() * 2, 0), r: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: new THREE.Vector3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8), rest: false });
  }
  const off = new THREE.Vector3(), tmp = new THREE.Matrix4();
  let pops = 0;
  return {
    tick(dt) {
      P.forEach((c, i) => {
        if (!c.rest) { c.v.y -= 9 * dt; c.p.addScaledVector(c.v, dt); c.r.addScaledVector(c.w, dt);
          const fl = area.floorAt ? area.floorAt(c.p.x, c.p.z) : 0.04;
          if (c.p.y < fl + 0.04) { c.p.y = fl + 0.04; if (Math.abs(c.v.y) > 1.2) { c.v.y *= -0.35; c.v.x = (Math.random() - 0.5) * 1.5; c.v.z = (Math.random() - 0.5) * 1.5; c.w.multiplyScalar(0.5); if (pops++ % 9 === 0) SND.pop(); } else { c.rest = true; c.r.x = Math.PI / 2 * Math.round(c.r.x / (Math.PI / 2)); } } }
        q.setFromEuler(e.set(c.r.x, c.r.y, c.r.z)); m.compose(c.p, q, sv); mid.setMatrixAt(i, m);
        for (const s of [-1, 1]) { off.set(s * 0.085, 0, 0).applyQuaternion(q); tmp.compose(off.add(c.p), q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, s * Math.PI / 2))), one); ends.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), tmp); }
      });
      mid.instanceMatrix.needsUpdate = true; ends.instanceMatrix.needsUpdate = true;
    },
    remove() { scene.remove(mid, ends); mid.geometry.dispose(); ends.geometry.dispose(); },
  };
}

// ------------------------------------------------------------------ Dad's bread (it rises, and keeps rising)
export function makeBread() {
  const crust = paint(256, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a4a1a'); g.addColorStop(0.5, '#c07a30'); g.addColorStop(1, '#e0a860'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#f2d8a0'; x.lineWidth = 6; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(40 + k * 50, 20); x.quadraticCurveTo(60 + k * 50, 40, 50 + k * 50, 64); x.stroke(); }
    for (let k = 0; k < 400; k++) { x.fillStyle = 'rgba(255,240,210,.35)'; x.fillRect(Math.random() * w, Math.random() * h * 0.5, 2, 2); } });
  const b = new THREE.Group(), loaf = add(b, new THREE.SphereGeometry(0.15, 32, 20), std('#ffffff', { map: crust, roughness: 0.75 }));
  loaf.scale.set(1.4, 0.7, 0.9); loaf.position.y = 0.08;
  const S = { mode: 'still', t: 0, from: new THREE.Vector3(), ceil: 2.6 };
  b.userData = { S };
  b.tick = (dt, t) => {
    S.t += dt;
    if (S.mode === 'puff') { const k = ease(S.t / 2); b.scale.setScalar(1 + k * 0.5); b.position.y = S.from.y + Math.sin(S.t * 20) * 0.005 * (1 - k); if (S.t > 2) { S.mode = 'rise'; S.t = 0; SND.rise(); } }
    else if (S.mode === 'rise') { const top = S.ceil - 0.2 * 1.5; b.position.y = Math.min(top, S.from.y + S.t * S.t * 0.55); b.rotation.z = Math.sin(S.t * 2) * 0.1; if (b.position.y >= top) { S.mode = 'bonk'; S.t = 0; SND.bonk(); } }
    else if (S.mode === 'bonk') { const top = S.ceil - 0.3; b.position.y = top - Math.abs(Math.sin(S.t * 6)) * 0.12 * Math.exp(-S.t * 2); b.scale.y = 1.5 * (1 - 0.15 * Math.exp(-S.t * 4)); if (S.t > 2) S.mode = 'stuck'; }
    else if (S.mode === 'stuck') { b.position.y = S.ceil - 0.3 + Math.sin(t * 1.6) * 0.015; b.rotation.z = Math.sin(t * 0.8) * 0.05; }
  };
  return b;
}

// ------------------------------------------------------------------ a paper crane that flies in and lands
export function makeCrane() {
  const paper = std('#fbf4e2', { side: THREE.DoubleSide, roughness: 0.9, emissive: 0x3a3020, emissiveIntensity: 0.25 });
  const tri = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return g; };
  const crane = new THREE.Group(), body = new THREE.Group(); crane.add(body);
  add(body, tri([0, 0, 0.12], [0, 0.06, -0.08], [0.03, -0.02, -0.08]), paper); add(body, tri([0, 0, 0.12], [0, 0.06, -0.08], [-0.03, -0.02, -0.08]), paper);
  add(body, tri([0, 0.0, 0.08], [0, 0.16, 0.2], [0.01, 0.02, 0.1]), paper);                 // neck
  add(body, tri([0, 0.16, 0.2], [0, 0.13, 0.25], [0.01, 0.15, 0.2]), paper);               // head
  add(body, tri([0, 0.02, -0.06], [0, 0.14, -0.2], [0.01, 0.02, -0.1]), paper);            // tail
  const wings = []; for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(0, 0.03, 0); body.add(w); add(w, tri([0, 0, 0.06], [0, 0, -0.06], [s * 0.2, 0.02, -0.02]), paper); wings.push(w); }
  // a soft glow so it reads in the dusk
  const glow = new THREE.PointLight(0xffe8b0, 0.6, 1.5, 2); crane.add(glow);
  const S = { mode: 'fly', t: 0, path: null, dur: 4 };
  crane.userData = { S };
  crane.tick = (dt, t) => {
    S.t += dt; const flapRate = S.mode === 'fly' ? 10 : 2;
    wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(t * flapRate) * (S.mode === 'fly' ? 0.7 : 0.15));
    if (S.mode === 'fly' && S.path) { const u = Math.min(1, S.t / S.dur), p = S.path.getPointAt(ease(u)), q = S.path.getTangentAt(Math.min(0.999, ease(u))); crane.position.copy(p); crane.position.y += Math.sin(S.t * 3) * 0.03; crane.rotation.y = Math.atan2(q.x, q.z); if (Math.sin(t * flapRate) > 0.95) SND.flap(); if (u >= 1) S.mode = 'rest'; }
  };
  return crane;
}
