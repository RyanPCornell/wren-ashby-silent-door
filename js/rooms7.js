// Chapter 7 room: the Midnight Forest at night. One big forest with a path that winds from the gate at the
// edge (z ≈ 15), through a patch where the trees have gone grey (around (-2.5, 2)), to a clearing with an old
// stone cairn (around (1, -12)). Moonlight, fog, fireflies and glowing mushrooms. Built and painted in code.
//   room.grey.set(k)  k = 1 the patch is drained of colour, 0 it is green again
//   room.path         the CatmullRom curve of the path (x, 0, z)
//   room.cairn.word(text, k)  silver letters glowing on the cairn's face (k = 0..1)
import * as THREE from 'three';
import * as TX from './tex.js';
import { KIT } from './rooms.js?v=18';
import { makeLantern } from './rooms1.js?v=21';
const { std, mesh, box, cyl, paint } = KIT;
const rnd = TX.rng(7777), V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, i = 1.5, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: i, roughness: 0.4 }, o));
function grp(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }

function nightSky(w = 2048, h = 1024) {
  return paint(w, h, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, '#050816'); gr.addColorStop(0.7, '#101a3a'); gr.addColorStop(1, '#1c2a4a'); x.fillStyle = gr; x.fillRect(0, 0, w, h * 0.5);
    x.fillStyle = '#0c1222'; x.fillRect(0, h * 0.5, w, h * 0.5);
    for (let k = 0; k < 1400; k++) { const sy = rnd() * h * 0.46, a = 0.25 + rnd() * 0.75 * (1 - sy / (h * 0.5)); x.fillStyle = `rgba(${220 + rnd() * 35},${225 + rnd() * 30},255,${a})`; const r = rnd() < 0.04 ? 1.8 : 0.9; x.beginPath(); x.arc(rnd() * w, sy, r, 0, 7); x.fill(); }
    // the moon, low over the trees, with a soft halo
    const mx = w * 0.62, my = h * 0.2, hal = x.createRadialGradient(mx, my, 10, mx, my, 160); hal.addColorStop(0, 'rgba(220,230,255,0.55)'); hal.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = hal; x.beginPath(); x.arc(mx, my, 160, 0, 7); x.fill();
    x.fillStyle = '#f4f2e6'; x.beginPath(); x.arc(mx, my, 34, 0, 7); x.fill();
    x.fillStyle = 'rgba(180,180,170,0.35)'; for (const [dx, dy, r] of [[-10, -8, 8], [9, 6, 6], [4, -14, 4], [-6, 12, 5]]) { x.beginPath(); x.arc(mx + dx, my + dy, r, 0, 7); x.fill(); }
    // a jagged black treeline all the way round
    x.fillStyle = '#060a12'; x.beginPath(); x.moveTo(0, h * 0.5);
    for (let i = 0; i <= w; i += 9) x.lineTo(i, h * 0.47 - Math.abs(Math.sin(i / 23)) * 26 - (i % 27 < 9 ? 18 : 0) - Math.sin(i / 91) * 14);
    x.lineTo(w, h * 0.5); x.fill();
  });
}

export function forest() {
  const g = new THREE.Group();
  const sky = mesh(g, new THREE.SphereGeometry(180, 40, 20), new THREE.MeshBasicMaterial({ map: nightSky(), side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false; sky.receiveShadow = false;
  const mossT = paint(256, 256, (x, w, h) => { x.fillStyle = '#1e2e22'; x.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { x.fillStyle = `rgba(${30 + rnd() * 50},${50 + rnd() * 60},${30 + rnd() * 40},0.6)`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2); }
    for (let k = 0; k < 160; k++) { x.fillStyle = `rgba(${90 + rnd() * 60},${60 + rnd() * 40},${30},0.5)`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 3, 1.5, rnd() * 3, 0, 7); x.fill(); } }, [40, 40]);
  const ground = mesh(g, new THREE.PlaneGeometry(240, 240), std('#ffffff', { map: mossT, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;

  // ---- the path: a dirt ribbon along a winding curve
  const path = new THREE.CatmullRomCurve3([V(0, 0, 34), V(0.3, 0, 20), V(0.5, 0, 14), V(-1.2, 0, 8), V(-2.8, 0, 3), V(-2.2, 0, -2), V(0.2, 0, -6), V(1, 0, -10)]);
  { const N = 160, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const t = i / N, p = path.getPoint(t), d = path.getTangent(t), n = V(-d.z, 0, d.x).normalize(), w = 0.9 + Math.sin(t * 19) * 0.12;
      pos.push(p.x + n.x * w, 0.02, p.z + n.z * w, p.x - n.x * w, 0.02, p.z - n.z * w); uv.push(0, t * 30, 1, t * 30); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const dirt = paint(128, 256, (x, w, h) => { x.fillStyle = '#4a3a2a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${90 + rnd() * 60},${70 + rnd() * 40},${50 + rnd() * 30},0.55)`; x.fillRect(rnd() * w, rnd() * h, 2, 2); }
      const fade = x.createLinearGradient(0, 0, w, 0); fade.addColorStop(0, 'rgba(30,46,34,1)'); fade.addColorStop(0.22, 'rgba(30,46,34,0)'); fade.addColorStop(0.78, 'rgba(30,46,34,0)'); fade.addColorStop(1, 'rgba(30,46,34,1)'); x.fillStyle = fade; x.fillRect(0, 0, w, h); });
    dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping;
    const pm = new THREE.Mesh(geo, std('#ffffff', { map: dirt, roughness: 1 })); pm.receiveShadow = true; g.add(pm); }
  const nearPath = (x, z, r) => { for (let i = 0; i <= 80; i++) { const p = path.getPoint(i / 80); if ((p.x - x) ** 2 + (p.z - z) ** 2 < r * r) return true; } return false; };

  // ---- trees (instanced). Trees near the grey patch get their own meshes so their colour can drain away.
  const GREY = V(-2.5, 0, 2), CLEAR = V(1, 0, -12);
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.3, 1, 7); trunkGeo.translate(0, 0.5, 0);
  const leafGeo = new THREE.ConeGeometry(1, 1, 8); leafGeo.translate(0, 0.5, 0);
  const spots = [];
  for (let k = 0; k < 900 && spots.length < 260; k++) {
    const x = (rnd() - 0.5) * 70, z = 30 - rnd() * 62;
    if (nearPath(x, z, 2.4)) continue; if ((x - CLEAR.x) ** 2 + (z - CLEAR.z) ** 2 < 6.2 ** 2) continue; if (Math.abs(x) < 4 && z > 12 && z < 19) continue;
    if (spots.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < 2.2 ** 2)) continue;
    spots.push({ x, z, h: 5 + rnd() * 5, s: 0.8 + rnd() * 0.6, grey: (x - GREY.x) ** 2 + (z - GREY.z) ** 2 < 5.6 ** 2 });
  }
  const trunkCol = new THREE.Color('#3a2c22'), leafCol = new THREE.Color('#1d3a2e'), greyCol = new THREE.Color('#4a4a50'), greyLeaf = new THREE.Color('#505259');
  const sets = { live: { trunk: std('#ffffff', { roughness: 1 }), leaf: std('#ffffff', { roughness: 0.9 }) }, grey: { trunk: std(trunkCol.getHex(), { roughness: 1 }), leaf: std(leafCol.getHex(), { roughness: 0.9 }) } };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  for (const kind of ['live', 'grey']) {
    const list = spots.filter(s => s.grey === (kind === 'grey')); if (!list.length) continue;
    const trunks = new THREE.InstancedMesh(trunkGeo, sets[kind].trunk, list.length), leaves = new THREE.InstancedMesh(leafGeo, sets[kind].leaf, list.length * 3);
    list.forEach((s, i) => {
      q.setFromAxisAngle(V(0, 1, 0), rnd() * 6.3); m4.compose(ps.set(s.x, 0, s.z), q, sc.set(s.s, s.h * 0.55, s.s)); trunks.setMatrixAt(i, m4);
      if (kind === 'live') trunks.setColorAt(i, trunkCol.clone().multiplyScalar(0.8 + rnd() * 0.4));
      for (let k = 0; k < 3; k++) { const r = (2.0 - k * 0.5) * s.s, hh = 2.6 * s.s; m4.compose(ps.set(s.x, s.h * 0.32 + k * hh * 0.6, s.z), q, sc.set(r, hh, r)); leaves.setMatrixAt(i * 3 + k, m4);
        if (kind === 'live') leaves.setColorAt(i * 3 + k, leafCol.clone().offsetHSL((rnd() - 0.5) * 0.04, 0, (rnd() - 0.5) * 0.06)); }
    });
    trunks.castShadow = leaves.castShadow = true; trunks.receiveShadow = leaves.receiveShadow = true; g.add(trunks, leaves);
  }
  // the grey patch: a pale circle on the ground under the drained trees, and a pale fog of colourless leaves
  const ash = mesh(g, new THREE.CircleGeometry(5.8, 40), new THREE.MeshBasicMaterial({ map: TX.glowSprite('rgba(170,170,178,1)', 'rgba(150,150,160,0.6)'), transparent: true, opacity: 0, depthWrite: false }), GREY.x, 0.03, GREY.z); ash.rotation.x = -Math.PI / 2; ash.castShadow = false;
  const grey = { k: 0, set(k) { this.k = k; sets.grey.trunk.color.copy(trunkCol).lerp(greyCol, k); sets.grey.leaf.color.copy(leafCol).lerp(greyLeaf, k); sets.grey.leaf.emissive.set('#20222a').multiplyScalar(k * 0.4); ash.material.opacity = k * 0.55; } };
  grey.set(0);

  // ---- the gate at the edge of the forest, with a painted sign
  const gate = grp(g, 0.5, 0, 15.5), wd = std('#ffffff', TX.wood({ color: '#4a3424', planks: 2, seed: 71 }));
  for (const s of [-1, 1]) { cyl(gate, 0.13, 0.16, 3.4, wd, s * 1.5, 1.7, 0, 8); for (let k = 1; k < 5; k++) { cyl(gate, 0.07, 0.08, 1.1, wd, s * (1.5 + k * 1.3), 0.55, 0, 6); box(gate, 1.3, 0.08, 0.06, wd, s * (0.85 + k * 1.3), 0.85, 0); } }
  box(gate, 3.4, 0.22, 0.2, wd, 0, 3.3, 0);
  { const t = paint(512, 160, (x, w, h) => { x.fillStyle = '#2a1c12'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#e8d8a8'; x.textAlign = 'center'; x.font = '700 38px Georgia'; x.fillText('THE MIDNIGHT FOREST', w / 2, 74); x.font = 'italic 30px Georgia'; x.fillStyle = '#c8b888'; x.fillText('Keep to the path', w / 2, 122); });
    const sg = mesh(gate, new THREE.PlaneGeometry(2.4, 0.75), std('#ffffff', { map: t, side: THREE.DoubleSide, roughness: 0.9 }), 0, 2.75, 0.06); sg.castShadow = false;
    for (const s of [-1, 1]) cyl(gate, 0.01, 0.01, 0.3, std('#222'), s * 1.0, 3.12, 0.06, 4); }
  const gateLamp = makeLantern('#ffcf7a', true, 3, 9); gateLamp.position.set(1.5, 3.05, 0.35); gate.add(gateLamp); gateLamp.userData.set(1);

  // ---- the clearing: a ring of low standing stones around an old cairn, and a fallen log
  const stoneM = std('#ffffff', TX.stone({ color: '#7a7a80', seed: 77 })), mossy = std('#5a6a5a', { roughness: 1 });
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + 0.2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI * 0.45), Math.cos(a - Math.PI * 0.45))) < 0.35) continue;
    const s = mesh(g, new THREE.BoxGeometry(0.5, 1.1 + rnd() * 0.5, 0.35), stoneM, CLEAR.x + Math.cos(a) * 5.4, 0.55, CLEAR.z + Math.sin(a) * 5.4); s.rotation.set((rnd() - 0.5) * 0.15, -a, (rnd() - 0.5) * 0.15); }
  const cairnG = grp(g, CLEAR.x, 0, CLEAR.z - 2.4);
  for (let k = 0; k < 14; k++) { const lay = k < 6 ? 0 : k < 10 ? 1 : k < 13 ? 2 : 3, n = [6, 4, 3, 1][lay], i = k - [0, 6, 10, 13][lay], a = i / n * Math.PI * 2 + lay, r = [0.55, 0.38, 0.22, 0][lay];
    const st = mesh(cairnG, new THREE.DodecahedronGeometry(0.32 - lay * 0.04, 0), k % 4 ? stoneM : mossy, Math.cos(a) * r, 0.22 + lay * 0.36, Math.sin(a) * r); st.scale.set(1.2, 0.75, 1); st.rotation.y = rnd() * 6; }
  // a flat face-stone in front of the cairn where a word can glow
  const face = mesh(cairnG, new THREE.BoxGeometry(1.1, 0.8, 0.14), stoneM, 0, 0.45, 0.68); face.rotation.x = -0.12;
  const wordC = document.createElement('canvas'); wordC.width = 512; wordC.height = 256; const wordT = new THREE.CanvasTexture(wordC); wordT.colorSpace = THREE.SRGBColorSpace;
  const wordM = new THREE.MeshBasicMaterial({ map: wordT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const wordP = mesh(cairnG, new THREE.PlaneGeometry(1.0, 0.5), wordM, 0, 0.47, 0.76); wordP.rotation.x = -0.12; wordP.castShadow = false;
  const cairnLight = new THREE.PointLight('#bcd8ff', 0, 4, 1.6); cairnLight.position.set(0, 0.8, 1.3); cairnG.add(cairnLight);
  const cairn = { g: cairnG, word(text, k = 1) {
    const x = wordC.getContext('2d'); x.clearRect(0, 0, 512, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 88px Georgia'; x.shadowColor = '#5aa0e0'; x.shadowBlur = 14; x.fillStyle = '#b8dcff';
    // older words, worn faint, above the new one
    x.globalAlpha = 0.35; x.font = 'italic 34px Georgia'; x.fillText('Rosalind · Light', 256, 48); x.globalAlpha = 1; x.font = '700 88px Georgia';
    if (text) { x.fillText(text, 256, 150); x.shadowBlur = 0; x.lineWidth = 2; x.strokeStyle = 'rgba(30,60,110,0.8)'; x.strokeText(text, 256, 150); } wordT.needsUpdate = true; wordM.opacity = k * 0.92; cairnLight.intensity = k * 0.9; } };
  cairn.word('', 0);
  const log = grp(g, CLEAR.x - 3.2, 0, CLEAR.z + 1.2); log.rotation.y = 0.9; const logM = std('#ffffff', TX.wood({ color: '#4a3a2a', planks: 1, seed: 79 }));
  const lg = cyl(log, 0.3, 0.34, 3.2, logM, 0, 0.3, 0, 12); lg.rotation.z = Math.PI / 2;
  // glowing mushrooms in rings and clumps
  const capM = glowMat('#5ab8f0', 0.55), capM2 = glowMat('#9a80f0', 0.5), stemM = std('#d8d0c0', { emissive: '#3a4a5a', emissiveIntensity: 0.4 });
  const shroom = (x, z, s, m) => { const sh = grp(g, x, 0, z); sh.scale.setScalar(s); cyl(sh, 0.025, 0.035, 0.16, stemM, 0, 0.08, 0, 6).castShadow = false; const c = mesh(sh, new THREE.SphereGeometry(0.08, 10, 6, 0, 6.3, 0, 1.6), m, 0, 0.15, 0); c.castShadow = false; };
  for (let k = 0; k < 22; k++) { const a = k / 22 * 6.28; shroom(CLEAR.x + Math.cos(a) * 4.2 + (rnd() - 0.5) * 0.4, CLEAR.z + Math.sin(a) * 4.2, 0.8 + rnd() * 0.8, k % 3 ? capM : capM2); }
  for (let c = 0; c < 26; c++) { let x, z; do { x = (rnd() - 0.5) * 30; z = 22 - rnd() * 40; } while (nearPath(x, z, 1.3)); for (let k = 0; k < 3 + rnd() * 4; k++) shroom(x + (rnd() - 0.5) * 0.6, z + (rnd() - 0.5) * 0.6, 0.6 + rnd() * 0.9, rnd() < 0.7 ? capM : capM2); }
  for (const [x, z, c] of [[CLEAR.x, CLEAR.z, '#6ab8ff'], [-6, 6, '#8aa8ff'], [4, 8, '#8ad0ff']]) { const L = new THREE.PointLight(c, 1.2, 9, 1.6); L.position.set(x, 0.6, z); g.add(L); }

  // ---- fireflies drifting between the trees
  const NF = 260, fp = new Float32Array(NF * 3), fs = [];
  for (let i = 0; i < NF; i++) { fs.push([(rnd() - 0.5) * 40, 0.4 + rnd() * 3, 24 - rnd() * 44, rnd() * 6]); }
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const flies = new THREE.Points(fgeo, new THREE.PointsMaterial({ color: 0xd8ff9a, size: 0.12, map: TX.glowSprite('rgba(255,255,220,1)', 'rgba(200,255,120,0.4)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flies.frustumCulled = false; g.add(flies);

  // ---- light: moonlight and a deep blue sky-fill
  g.add(new THREE.HemisphereLight(0x5a6a9a, 0x14201a, 0.75));
  const moon = new THREE.DirectionalLight(0xb8c8ff, 0.9); moon.position.set(-14, 26, -20); moon.target.position.set(0, 0, 2); g.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); { const c = moon.shadow.camera; c.left = c.bottom = -26; c.right = c.top = 26; c.far = 90; } moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.04;

  const tick = (dt, t) => {
    for (let i = 0; i < NF; i++) { const [x, y, z, p] = fs[i]; fp[i * 3] = x + Math.sin(t * 0.3 + p) * 1.2; fp[i * 3 + 1] = y + Math.sin(t * 0.7 + p * 2) * 0.4; fp[i * 3 + 2] = z + Math.cos(t * 0.25 + p) * 1.2; }
    fgeo.attributes.position.needsUpdate = true; flies.material.opacity = 0.65 + Math.sin(t * 3) * 0.2; gateLamp.tick(dt, t);
  };
  return {
    g, tick, path, grey, cairn, gate, gateLamp, moon, flies, GREY, CLEAR,
    spots: { wren: [0.4, 0, 17.0, Math.PI], brack: [1.6, 0, 14.4, 0.4] },
    shots: {
      gate: [[1.0, 2.1, 25.0], [0.4, 2.0, 15.0]], gateIn: [[0.8, 1.6, 12.2], [0.5, 1.5, 17.5]], forestIn: [[0.6, 1.7, 17.6], [-1.6, 1.4, 6.0]],
      grey: [[0.8, 2.2, 8.4], [-2.8, 1.0, 2.0]], greyHigh: [[-1.0, 3.4, 9.6], [-2.6, 0.9, 1.0]],
      clearing: [[-1.8, 2.2, -3.8], [1.0, 0.9, -12.5]], cairn: [[0.4, 1.3, -11.2], [1.0, 0.6, -14.4]], sky: [[0, 1.5, 6], [6, 14, -40]],
    },
  };
}
