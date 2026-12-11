// Wren Ashby: a detailed, animated hero built from code (no model files).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeQuill } from './hall.js';
import { stripes } from './tex.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.65 }, o));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function add(p, m, x = 0, y = 0, z = 0) { m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; }

function eyeTex(iris) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#fbf8f4'; x.fillRect(0, 0, 128, 128);
  const g = x.createRadialGradient(64, 64, 6, 64, 64, 40); g.addColorStop(0, '#2b4a1e'); g.addColorStop(0.45, iris); g.addColorStop(0.9, '#3a5a2a'); g.addColorStop(1, '#1a2a12');
  x.fillStyle = g; x.beginPath(); x.arc(64, 64, 40, 0, 7); x.fill();
  x.strokeStyle = 'rgba(255,240,180,0.35)'; x.lineWidth = 1.5; for (let a = 0; a < 6.28; a += 0.2) { x.beginPath(); x.moveTo(64 + Math.cos(a) * 16, 64 + Math.sin(a) * 16); x.lineTo(64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36); x.stroke(); }
  x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(64, 64, 15, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.arc(50, 48, 9, 0, 7); x.fill(); x.beginPath(); x.arc(78, 80, 4, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function faceTex() { // freckles + blush painted onto the face
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#f2c9a8'; x.fillRect(0, 0, 256, 256);
  for (const cx of [72, 184]) { const g = x.createRadialGradient(cx, 150, 2, cx, 150, 34); g.addColorStop(0, 'rgba(240,120,120,0.55)'); g.addColorStop(1, 'rgba(240,120,120,0)'); x.fillStyle = g; x.fillRect(cx - 40, 110, 80, 80); }
  x.fillStyle = 'rgba(160,90,50,0.55)'; const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9);
  for (let k = 0; k < 34; k++) { const cx = 128 + (r() - 0.5) * 140, cy = 128 + (r() - 0.5) * 36; if (Math.abs(cx - 128) < 10) continue; x.beginPath(); x.arc(cx, cy, 1.4 + r() * 1.6, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildWren() {
  const W = new THREE.Group(), skin = std(0xf2c9a8, { roughness: 0.55 }), hairM = std(0x9a3e1e, { roughness: 0.55, metalness: 0.05 }), hairHi = std(0xc0602e, { roughness: 0.5 });
  const robe = std(0x17151d, { roughness: 0.8, side: THREE.DoubleSide }), lining = std(0x4a2a8a, { roughness: 0.6, side: THREE.DoubleSide }), mustard = std(0xd9a72e, { roughness: 0.85 });
  const body = new THREE.Group(); body.position.y = 0; W.add(body);

  // ---- legs and shoes
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.1, 0.62, 0); body.add(leg);
    add(leg, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.56, 12), std(0x2a2440, { roughness: 0.9 })), 0, -0.3, 0);
    const shoe = add(leg, new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.12, 4, 12), std(0x6a1a22, { roughness: 0.35, metalness: 0.1 })), 0, -0.6, 0.04); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1, 1, 0.7);
    add(leg, new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), std(0x6a1a22)), 0, -0.56, 0.02).rotation.y = Math.PI / 2;
    legs.push(leg);
  }
  // ---- robe: a flared lathe with violet lining and a mustard cardigan underneath
  const prof = [[0.17, 1.32], [0.21, 1.22], [0.24, 1.05], [0.29, 0.8], [0.36, 0.5], [0.41, 0.3]].map(p => new THREE.Vector2(p[0], p[1]));
  const robeG = new THREE.LatheGeometry(prof.slice().reverse(), 40, Math.PI * 0.08 + Math.PI / 2, Math.PI * 1.84);
  const robeM = add(body, new THREE.Mesh(robeG, robe)); robeM.rotation.y = 0;
  const linG = new THREE.LatheGeometry(prof.slice().reverse().map(v => new THREE.Vector2(v.x - 0.012, v.y)), 40, Math.PI * 0.08 + Math.PI / 2, Math.PI * 1.84); add(body, new THREE.Mesh(linG, lining));
  const cardi = add(body, new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.52, 20), mustard), 0, 1.0, 0.0);
  add(body, new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.24, 20), std(0x4a4458, { roughness: 0.85 })), 0, 0.7, 0); // pleated skirt peek
  for (let k = 0; k < 4; k++) add(body, new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), std(0xf4ead2, { roughness: 0.3 })), 0, 1.18 - k * 0.1, 0.205 + k * 0.012);
  // collar + tie
  for (const s of [-1, 1]) { const col = add(body, new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 3), std(0xf4f0ea)), s * 0.06, 1.3, 0.13); col.rotation.set(0.2, 0, s * 2.3); }
  // scarf in Starlight colors
  const scarfT = stripes('#3b2370', '#d9d4f2', 10); scarfT.repeat.set(1, 1);
  const scarf = add(body, new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.06, 10, 24), std(0xffffff, { map: scarfT, roughness: 0.9 })), 0, 1.33, 0); scarf.rotation.x = Math.PI / 2;
  const tail = add(body, new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.04), std(0xffffff, { map: scarfT, roughness: 0.9 })), 0.09, 1.1, 0.19); tail.rotation.set(0.12, 0, 0.12);

  // ---- arms (sleeves flare at the cuffs)
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.25, 1.27, 0); body.add(arm);
    const sl = add(arm, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.5, 14, 1, true), robe), 0, -0.25, 0);
    add(arm, new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.04, 14, 1, true), lining), 0, -0.49, 0);
    const hand = add(arm, new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), skin), 0, -0.56, 0.01); hand.scale.set(1, 1.15, 0.85);
    arm.rotation.z = s * 0.12; arms.push(arm);
  }
  // a quill-wand in her right hand
  const wand = makeQuill(0.16); wand.position.set(0, -0.6, 0.05); wand.rotation.x = Math.PI * 0.55; arms[1].add(wand);
  const wandTip = new THREE.Object3D(); wandTip.position.set(0, -0.2, 0); wand.add(wandTip);

  // ---- head
  const head = new THREE.Group(); head.position.y = 1.62; body.add(head);
  add(head, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 12), skin), 0, -0.24, 0);
  const faceMat = std(0xffffff, { map: faceTex(), roughness: 0.55 });
  const skull = add(head, new THREE.Mesh(new THREE.SphereGeometry(0.24, 40, 30), faceMat)); skull.scale.set(1, 1.04, 0.98);
  skull.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2 === 0) a[i] = (v * 2 + 0.5) % 1; }); // put the freckle band on the front
  add(head, new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), skin), 0, -0.1, 0.1).scale.set(1.25, 0.8, 1); // cheeks/jaw
  for (const s of [-1, 1]) add(head, new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), skin), s * 0.235, -0.01, 0).scale.set(0.6, 1, 0.8);
  add(head, new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), std(0xeeb898, { roughness: 0.5 })), 0, -0.035, 0.236).scale.set(1.1, 0.9, 1);
  const smile = new THREE.CatmullRomCurve3([V(-0.042, -0.092, 0.212), V(-0.02, -0.11, 0.22), V(0.02, -0.11, 0.22), V(0.042, -0.092, 0.212)]);
  const mouth = add(head, new THREE.Mesh(new THREE.TubeGeometry(smile, 16, 0.0075, 6, false), std(0x8a2a30, { roughness: 0.4 })));
  const eyes = [], white = std(0xfbf8f4, { roughness: 0.15 }), irisM = std(0x5a8a34, { roughness: 0.2 }), pup = std(0x0a0806, { roughness: 0.1 }), shine = new THREE.MeshBasicMaterial({ color: 0xffffff }), lashM = std(0x2a1410, { roughness: 0.6 });
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.09, 0.025, 0.222); e.rotation.y = s * 0.26; e.scale.setScalar(1.12); head.add(e);
    const wh = new THREE.Mesh(new THREE.SphereGeometry(0.046, 24, 16), white); wh.scale.set(1, 1.15, 0.45); e.add(wh);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.032, 20, 14), irisM); ir.scale.set(1, 1.12, 0.42); ir.position.set(0, -0.003, 0.011); e.add(ir);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 12), pup); pu.scale.set(1, 1.12, 0.42); pu.position.set(0, -0.003, 0.019); e.add(pu);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), shine); h1.position.set(-0.011, 0.012, 0.026); e.add(h1);
    const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 6), shine); h2.position.set(0.01, -0.013, 0.025); e.add(h2);
    const arc = new THREE.CatmullRomCurve3([V(-0.048, 0.006, 0.006), V(-0.02, 0.05, 0.02), V(0.02, 0.05, 0.02), V(0.05, 0.02, 0.008), V(0.062, 0.034, 0.004)].map(v => (v.x *= s, v)));
    e.add(new THREE.Mesh(new THREE.TubeGeometry(arc, 16, 0.0055, 5, false), lashM));
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 12), skin); lid.scale.set(1.06, 0.01, 0.55); lid.position.set(0, 0.03, 0.004); e.add(lid);
    const brow = add(head, new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.07, 3, 8), hairM), s * 0.09, 0.115, 0.205); brow.rotation.z = Math.PI / 2 + s * 0.12;
    eyes.push({ e, lid });
  }

  // ---- hair: a sculpted cap, a full back mass, wavy locks in two tones, a fringe, and a messy bun with a pencil
  add(head, new THREE.Mesh(new THREE.SphereGeometry(0.255, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM), 0, 0.015, -0.015).scale.set(1.04, 1.06, 1.06);
  add(head, new THREE.Mesh(new THREE.SphereGeometry(0.26, 28, 20), hairM), 0, -0.1, -0.075).scale.set(1.04, 1.25, 0.78);
  const strands = [[], []], rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(31);
  for (let k = 0; k < 64; k++) {
    const a = -Math.PI * 0.6 + (k / 63) * Math.PI * 1.2 + Math.PI + (rnd() - 0.5) * 0.05;
    const sx = Math.sin(a), sz = Math.cos(a), len = 0.36 + rnd() * 0.16, pts = [], ph = rnd() * 6;
    for (let j = 0; j <= 7; j++) { const t = j / 7, r = 0.262 + t * 0.07 + Math.sin(t * 7 + ph) * 0.014; pts.push(V(sx * r + Math.sin(t * 10 + ph) * 0.018, 0.16 - t * len, sz * r * (sz < 0 ? 0.92 : 1))); }
    strands[k % 3 === 0 ? 1 : 0].push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.024 - rnd() * 0.006, 6, false));
  }
  for (let k = 0; k < 11; k++) { const pts = []; for (let j = 0; j <= 5; j++) { const t = j / 5; pts.push(V(-0.2 + k * 0.036 + t * 0.09, 0.265 - t * 0.1, 0.155 + t * 0.08 + Math.sin(t * 3.1) * 0.012)); } strands[k % 2].push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.022, 6, false)); }
  const hair = add(head, new THREE.Mesh(mergeGeometries(strands[0]), hairM)); add(hair, new THREE.Mesh(mergeGeometries(strands[1]), hairHi));
  const bun = add(head, new THREE.Mesh(new THREE.TorusKnotGeometry(0.075, 0.04, 64, 8, 2, 3), hairHi), 0, 0.2, -0.17); bun.rotation.x = 0.7;
  const pencil = new THREE.Group(); pencil.position.set(0, 0.22, -0.18); pencil.rotation.set(0.5, 0, 1.15); head.add(pencil);
  add(pencil, new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6), std(0xf2c42a, { roughness: 0.4 })));
  add(pencil, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.03, 8), std(0xb0b0b0, { metalness: 1, roughness: 0.3 })), 0, 0.18, 0);
  add(pencil, new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.04, 8), std(0xf09aa8)), 0, 0.215, 0);
  add(pencil, new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), std(0xe8c89a)), 0, -0.195, 0).rotation.z = Math.PI;
  // star hair clip
  const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.02 : 0.045; k ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const clip = add(head, new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.012, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 }), std(0xffd25a, { metalness: 1, roughness: 0.25, emissive: 0x553a00 })), 0.17, 0.17, 0.13); clip.rotation.y = 0.7;

  // ---- animation state
  const A = { walk: 0, speed: 0, blinkT: 2, cast: 0, castHold: 0 };
  W.userData = { body, head, legs, arms, eyes, hair, wandTip, wand, A };
  W.traverse(o => { if (o.isMesh) o.castShadow = true; });
  W.tick = function (dt, t) {
    A.walk += dt * A.speed * 7.5; const sw = Math.sin(A.walk) * Math.min(1, A.speed);
    legs[0].rotation.x = sw * 0.6; legs[1].rotation.x = -sw * 0.6;
    body.position.y = Math.abs(Math.cos(A.walk)) * 0.04 * Math.min(1, A.speed) + Math.sin(t * 2) * 0.006;
    body.rotation.z = Math.sin(A.walk) * 0.02 * A.speed;
    const castLift = Math.min(1, A.castHold);
    arms[0].rotation.x = -sw * 0.45; arms[1].rotation.x = sw * 0.45 * (1 - castLift) - castLift * 2.4;
    arms[1].rotation.z = 0.12 + castLift * -0.2; arms[0].rotation.z = -0.12 - castLift * 0.25 - Math.sin(t * 2) * 0.01;
    head.rotation.x = Math.sin(t * 1.3) * 0.03 - castLift * 0.15; head.rotation.y = Math.sin(t * 0.5) * 0.08;
    hair.rotation.x = Math.sin(t * 2.2) * 0.015 + A.speed * 0.04;
    A.blinkT -= dt; const bl = A.blinkT < 0.12 ? 1 : 0; if (A.blinkT < 0) A.blinkT = 2 + Math.random() * 3;
    eyes.forEach(o => { o.lid.scale.y = bl ? 1.2 : 0.01; o.lid.position.y = bl ? 0 : 0.03; });
    A.castHold = Math.max(0, A.castHold - dt * (A.cast > 0 ? 0 : 1.2)); if (A.cast > 0) { A.cast -= dt; A.castHold = Math.min(1, A.castHold + dt * 6); }
  };
  return W;
}
