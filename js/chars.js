// Rigged characters built on Quaternius' Universal Base Characters (CC0).
// The base bodies are T-posed adult rigs (UE-style bone names). We give them child
// proportions, hair and robes, pose them from code, and "bake" a seated crowd into
// instanced meshes so a full hall of detailed students still runs smoothly on iPad.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { stripes, INKS } from './tex.js';

const DIR = 'assets/chars/', loader = new GLTFLoader(), texL = new THREE.TextureLoader(), cache = {};
const load = n => cache[n] || (cache[n] = loader.loadAsync(DIR + n + '.gltf'));
// grown-ups use a separate, unreshaped copy of the base body (the shared one gets a child's face)
const loadAdult = n => cache['A:' + n] || (cache['A:' + n] = new GLTFLoader().loadAsync(DIR + n + '.gltf'));
const tex = (f, srgb) => { const t = texL.load(DIR + f); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
let SKIN = null, CLIPS = {};
export async function preloadChars() {
  await Promise.all(['Superhero_Female_FullBody', 'Superhero_Male_FullBody', 'Hair_Buns', 'Hair_Long', 'Hair_SimpleParted', 'Hair_Buzzed', 'Hair_BuzzedFemale'].map(load));
  for (const n of ['Superhero_Female_FullBody', 'Superhero_Male_FullBody']) kidifyHead((await load(n)).scene);
  const ag = await new GLTFLoader().loadAsync('assets/anim/UAL1_Standard.glb');
  // keep rotations (and the pelvis/root height); drop scale tracks so our child proportions survive
  ag.animations.forEach(c => { c.tracks = c.tracks.filter(tr => tr.name.endsWith('.quaternion') || /^(pelvis|root)\.position$/.test(tr.name)); CLIPS[c.name] = c; });
  SKIN = { f: { light: tex('T_Superhero_Female_Light_BaseColor.png', true), dark: tex('T_Superhero_Female_Dark_BaseColor.png', true) }, m: { light: tex('T_Superhero_Male_Ligh.png', true), dark: tex('T_Superhero_Male_Dark.png', true) } };
}
// Reshape an adult face into a child's: bigger eyes, smaller jaw/nose, shorter lower face, rounder skull.
// Works on the shared source geometry once (in bind pose), so every clone inherits it.
function kidifyHead(scene) {
  if (scene.userData.kid) return; scene.userData.kid = true; scene.updateMatrixWorld(true);
  let head = null, eyes = null; const skinned = [];
  scene.traverse(o => { if (o.isBone && o.name === 'Head') head = o; if (o.isSkinnedMesh) { skinned.push(o); if (/Eyes/.test(o.material.name)) eyes = o; } });
  const H = head.getWorldPosition(new THREE.Vector3());
  // eye centres (left/right) from the eye mesh
  const eyeC = [new THREE.Vector3(), new THREE.Vector3()], cnt = [0, 0], v = new THREE.Vector3();
  { const P = eyes.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(eyes.matrixWorld); const k = v.x > 0 ? 0 : 1; eyeC[k].add(v); cnt[k]++; } eyeC[0].divideScalar(cnt[0]); eyeC[1].divideScalar(cnt[1]); }
  const eyeY = (eyeC[0].y + eyeC[1].y) / 2, zc = H.z;
  for (const m of skinned) {
    const g = m.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, hi = m.skeleton.bones.indexOf(m.skeleton.bones.find(b => b.name === 'Head'));
    const inv = m.matrixWorld.clone().invert(), isEye = m === eyes;
    for (let i = 0; i < P.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hi) w += sw.getComponent(i, k);
      if (w < 0.02) continue;
      v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); const o = v.clone();
      if (isEye) { const E = v.x > 0 ? eyeC[0] : eyeC[1]; v.sub(E).multiplyScalar(1.28).add(E); v.y -= 0.004; }
      else {
        const rel = v.y - eyeY;
        if (rel < 0) { const k = Math.min(1, -rel / 0.11); v.x = H.x + (v.x - H.x) * (1 - 0.13 * k); v.z = zc + (v.z - zc) * (1 - 0.14 * k); v.y = eyeY + rel * (1 - 0.2 * k); }
        else { const k = Math.min(1, rel / 0.09); v.x = H.x + (v.x - H.x) * (1 + 0.05 * k); v.z = zc + (v.z - zc) * (1 + 0.04 * k); v.y = eyeY + rel * (1 + 0.06 * k); }
        for (const E of eyeC) { const d = o.distanceTo(E); if (d < 0.04) { const t = 1 - d / 0.04; v.add(o.clone().sub(E).multiplyScalar(0.25 * t)); } }
      }
      o.lerp(v, w).applyMatrix4(inv); P.setXYZ(i, o.x, o.y, o.z);
    }
    P.needsUpdate = true;
  }
}
const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// bind-pose landmarks of the base rig (metres, model space, facing +z, character's left = +x)
const BIND = { pelvis: 0.93, spine3: 1.29, neck: 1.48, head: 1.55, shoulder: 0.15, elbow: 0.39, wrist: 0.64, armY: 1.42, knee: 0.53 };

// ---------------------------------------------------------------- one person
// o: { body: 'f'|'m', skin: 'light'|'dark', tint, hair, hairColor, ink, robe, lining, cardigan, scarf, kidScale, headScale }
//    plain: everyday clothes (no robe or scarf), skirt: colour of a closed below-the-knee skirt, adult: grown-up body and face, beard: colour
export async function makePerson(o = {}) {
  const body = o.body || 'f', g = await (o.adult ? loadAdult : load)(body === 'f' ? 'Superhero_Female_FullBody' : 'Superhero_Male_FullBody');
  const model = SkeletonUtils.clone(g.scene), root = new THREE.Group(); root.add(model);
  model.updateMatrixWorld(true);
  const bones = {}; model.traverse(n => { if (n.isBone) bones[n.name] = n; });
  // remember each bone's rest rotation and its bind orientation in model space
  const rest = {}, Wb = {}; Object.values(bones).forEach(b => { rest[b.name] = b.quaternion.clone(); Wb[b.name] = b.getWorldQuaternion(new THREE.Quaternion()); });
  const bindWorld = {}; Object.values(bones).forEach(b => bindWorld[b.name] = b.matrixWorld.clone());

  // materials: per-person copies, swap skin, tint eyebrows/hair
  model.traverse(m => {
    if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.material = m.material.clone();
    if (/Superhero/.test(m.material.name) || /Superhero/.test(m.name)) { m.material.map = SKIN[body][o.skin || 'light']; m.material.color.setScalar((o.skin || 'light') === 'dark' ? 1.5 : 1.25); if (o.tint) m.material.color.multiply(new THREE.Color(o.tint)); m.material.roughness = 0.6; m.material.normalScale = new THREE.Vector2(0.6, 0.6); }
    if (m.name === 'Eyebrows' || /Hair/.test(m.material.name)) { m.material.map = null; m.material.color.set(o.browColor || o.hairColor || '#3a2418'); }
    if ((m.name === 'Eyes' || /Eyes/.test(m.material.name)) && o.eyeTint) m.material.color.set(o.eyeTint);
  });

  // attach a mesh to a bone, given where it should sit in bind (model) space
  function attach(boneName, mesh, pos = V(0, 0, 0), quat = new THREE.Quaternion(), scl = mesh.scale.clone()) {
    const want = new THREE.Matrix4().compose(pos, quat, scl), local = bindWorld[boneName].clone().invert().multiply(want);
    local.decompose(mesh.position, mesh.quaternion, mesh.scale); bones[boneName].add(mesh); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  }

  // hair (modelled in place at the origin, so it is re-parented to the head bone)
  if (o.hair) {
    const hg = await load('Hair_' + o.hair), hair = hg.scene.clone(true);
    hair.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.map = null; m.material.color.set(o.hairColor || '#4a2a1a'); m.material.roughness = 0.5; m.castShadow = true; });
    attach('Head', hair);
    if (o.hairExtra) o.hairExtra(attach, bones);
  }
  if (o.beard) { const bg = await load('Hair_Beard'), b = bg.scene.clone(true); b.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.map = null; m.material.color.set(o.beard); m.material.roughness = 0.6; m.castShadow = true; }); attach('Head', b); }

  // ---- clothes: skinned "shells" grown out of the body mesh itself, so they bend exactly like the body
  let bodyMesh = null; model.traverse(m => { if (m.isSkinnedMesh && (!bodyMesh || m.geometry.attributes.position.count > bodyMesh.geometry.attributes.position.count)) bodyMesh = m; });
  const mw = bodyMesh.matrixWorld.clone(), mwInv = mw.clone().invert(), gs = mw.getMaxScaleOnAxis(), skel = bodyMesh.skeleton;
  const bi = n => skel.bones.findIndex(b => b.name === n);
  function addSkinned(geo, mat) { const m = new THREE.SkinnedMesh(geo, mat); m.bind(skel, bodyMesh.bindMatrix); m.position.copy(bodyMesh.position); m.quaternion.copy(bodyMesh.quaternion); m.scale.copy(bodyMesh.scale); bodyMesh.parent.add(m); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
  // smooth > 0 relaxes the shell (Laplacian passes over welded neighbours) so cloth hangs loose instead of
  // hugging every muscle of the base body: used for grown-ups' shirts and trousers
  function shell(test, thick, mat, extra, smooth = 0) {
    const src = bodyMesh.geometry, P = src.attributes.position, N = src.attributes.normal, idx = src.index.array, v = new THREE.Vector3();
    const keep = new Uint8Array(P.count), bw = []; for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(mw); bw.push(v.clone()); keep[k] = test(v.x, v.y, v.z) ? 1 : 0; }
    const tris = []; for (let t = 0; t < idx.length; t += 3) if (keep[idx[t]] && keep[idx[t + 1]] && keep[idx[t + 2]]) tris.push(idx[t], idx[t + 1], idx[t + 2]);
    const g = src.clone(); g.setIndex(tris); const pos = g.attributes.position;
    for (let k = 0; k < P.count; k++) { if (!keep[k]) continue; const th = (thick + (extra ? extra(bw[k]) : 0)) / gs; pos.setXYZ(k, P.getX(k) + N.getX(k) * th, P.getY(k) + N.getY(k) * th, P.getZ(k) + N.getZ(k) * th); }
    if (smooth) {
      const key = k => `${P.getX(k).toFixed(4)},${P.getY(k).toFixed(4)},${P.getZ(k).toFixed(4)}`, weld = new Map(), id = new Int32Array(P.count).fill(-1); let n = 0;
      for (let k = 0; k < P.count; k++) if (keep[k]) { const kk = key(k); if (!weld.has(kk)) weld.set(kk, n++); id[k] = weld.get(kk); }
      const nb = Array.from({ length: n }, () => new Set()); for (let t = 0; t < tris.length; t += 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) nb[id[tris[t + a]]].add(id[tris[t + b]]);
      let cur = new Float32Array(n * 3); for (let k = 0; k < P.count; k++) if (id[k] >= 0) cur.set([pos.getX(k), pos.getY(k), pos.getZ(k)], id[k] * 3);
      const rest = cur.slice();
      for (let it = 0; it < smooth; it++) { const nx = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let c = 0, x = 0, y = 0, z = 0; nb[i].forEach(j => { x += cur[j * 3]; y += cur[j * 3 + 1]; z += cur[j * 3 + 2]; c++; }); if (!c) { nx.set(cur.subarray(i * 3, i * 3 + 3), i * 3); continue; } nx[i * 3] = cur[i * 3] * 0.4 + x / c * 0.6; nx[i * 3 + 1] = cur[i * 3 + 1] * 0.4 + y / c * 0.6; nx[i * 3 + 2] = cur[i * 3 + 2] * 0.4 + z / c * 0.6; } cur = nx; }
      // never sink inside the body: keep whichever of (smoothed, original offset) is further out along the normal
      for (let k = 0; k < P.count; k++) { const i = id[k]; if (i < 0) continue; const dx = cur[i * 3] - rest[i * 3], dy = cur[i * 3 + 1] - rest[i * 3 + 1], dz = cur[i * 3 + 2] - rest[i * 3 + 2], out = dx * N.getX(k) + dy * N.getY(k) + dz * N.getZ(k);
        if (out > 0) pos.setXYZ(k, cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]); else pos.setXYZ(k, rest[i * 3] + (dx - out * N.getX(k)), rest[i * 3 + 1] + (dy - out * N.getY(k)), rest[i * 3 + 2] + (dz - out * N.getZ(k))); }
      g.computeVertexNormals();
    }
    return addSkinned(g, mat);
  }
  const ax = x => Math.abs(x), isArm = (x, y) => ax(x) > 0.17 && y > 1.24;
  const robeM = std(o.robe || '#17151d', { side: THREE.DoubleSide, roughness: 0.85 }), linM = std(o.lining || INKS[o.ink || 'star'].a, { side: THREE.DoubleSide, roughness: 0.7 });
  const loose = o.adult || o.plain ? 60 : 0;   // everyday clothes hang loose (nothing form-fitting)
  shell((x, y) => y > 0.085 && y < 0.9 && !isArm(x, y), o.adult && !o.skirt ? 0.014 : 0.004, std(o.legs || '#2a2440', { roughness: 0.9 }), null, o.adult && !o.skirt ? loose : 0);                       // tights
  shell((x, y) => y <= 0.11, 0.012, std(o.shoes || '#2a1a1a', { roughness: 0.35, metalness: 0.1 }));                                 // shoes
  shell((x, y) => (y > 0.84 && y < 1.5 && ax(x) < 0.25) || (isArm(x, y) && ax(x) < 0.6), o.adult ? 0.016 : o.plain ? 0.012 : 0.007, std(o.cardigan || '#5a5a64', { roughness: 0.92 }), null, loose);
  if (o.coat) shell((x, y, z) => ((y > 0.8 && y < 1.53 && ax(x) < 0.26) || (isArm(x, y) && ax(x) < 0.58)) && !(ax(x) < 0.07 && z > 0.0 && y > 1.0 && y < 1.5), 0.03, std(o.coat, { side: THREE.DoubleSide, roughness: 0.85 }), null, loose);  // cardigan / shirt
  if (!o.plain) shell((x, y, z) => ((y > 0.8 && y < 1.53 && ax(x) < 0.26) || (isArm(x, y) && ax(x) < 0.63)) && !(ax(x) < 0.06 && z > 0.0 && y < 1.45), 0.02, robeM,
    p => isArm(p.x, p.y) ? Math.max(0, ax(p.x) - 0.42) * 0.35 : 0);                                                                     // robe with flared cuffs
  // the long skirt of the robe: a lathe skinned to the pelvis at the top and the thighs lower down
  const lathe = (pts, a0 = 0, al = Math.PI * 2) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40, a0, al);
  const open = 0.3, skirtPts = [[0.185, 0.98], [0.21, 0.86], [0.25, 0.66], [0.29, 0.48], [0.31, 0.38]];
  const layers = o.plain ? (o.skirt ? [[skirtPts.map(p => [p[0] - 0.02, p[1]]), std(o.skirt, { side: THREE.DoubleSide, roughness: 0.85 })]] : []) : [[skirtPts, robeM], [skirtPts.map(p => [p[0] - 0.01, p[1]]), linM]];
  for (const [pts, mat] of layers) {
    const op = o.plain ? 0 : open, g = lathe(pts, op, Math.PI * 2 - op * 2); g.translate(0, 0, -0.035);
    const P = g.attributes.position, n = P.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), pv = bi('pelvis'), tl = bi('thigh_l'), tr = bi('thigh_r'), v = new THREE.Vector3();
    for (let k = 0; k < n; k++) { v.fromBufferAttribute(P, k); const t = Math.min(1, Math.max(0, (0.95 - v.y) / 0.55)) * 0.6; si.set([pv, v.x > 0 ? tl : tr, 0, 0], k * 4); sw.set([1 - t, t, 0, 0], k * 4); v.applyMatrix4(mwInv); P.setXYZ(k, v.x, v.y, v.z); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.computeVertexNormals();
    addSkinned(g, mat);
  }
  // scarf in house colours
  if (!o.plain) { const I = INKS[o.ink || 'star'], sc = stripes(I.a, I.b, 10);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.042, 10, 24), std(0xffffff, { map: sc, roughness: 0.95 })); attach('spine_03', scarf, V(0, 1.47, -0.03), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.15, 0, 0)));
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.025), std(0xffffff, { map: sc, roughness: 0.95 })); attach('spine_03', tail, V(0.06, 1.31, 0.12), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0.08))); }
  if (o.extra) o.extra(attach, bones);

  // ---- child proportions
  // an 8-year-old: big head, short legs and arms, small hands, narrow flat chest
  const S = o.adult ? (o.scale || 0.97) : (o.kidScale || 0.78); root.scale.setScalar(S);
  const chest = o.adult ? 1 : 0.84, legs = o.adult ? 1 : 0.85, arms = o.adult ? 1 : 0.86;
  bones.spine_03.scale.setScalar(chest); ['neck_01', 'clavicle_l', 'clavicle_r'].forEach(n => bones[n].scale.setScalar(1 / chest));
  if (!o.adult) { bones.spine_02.scale.setScalar(0.94); bones.spine_03.scale.multiplyScalar(1 / 0.94); }
  bones.Head.scale.setScalar(o.headScale || (o.adult ? 1.06 : 1.42));
  ['upperarm_l', 'upperarm_r'].forEach(n => bones[n].scale.setScalar(arms));
  ['hand_l', 'hand_r'].forEach(n => bones[n].scale.setScalar(o.adult ? 1 : 0.92));
  ['thigh_l', 'thigh_r'].forEach(n => bones[n].scale.setScalar(legs));
  const legDrop = (BIND.pelvis - 0.07) * (1 - legs);

  // ---- posing: rotations are given in model space (x = pitch, y = turn, z = roll) and applied at each bone
  // ---- animation: Quaternius Universal Animation Library clips on the shared rig, plus a little code on top
  const mixer = new THREE.AnimationMixer(model), acts = {};
  for (const [name, clip] of Object.entries(CLIPS)) { const a = mixer.clipAction(clip); acts[name] = a; }
  ['Spell_Simple_Shoot', 'Spell_Simple_Enter', 'Jump_Start', 'Interact'].forEach(n => { if (acts[n]) { acts[n].setLoop(THREE.LoopOnce, 1); acts[n].clampWhenFinished = true; } });
  let cur = null;
  function play(name, fade = 0.25, restart = false) { const a = acts[name]; if (!a || (cur === a && !restart)) return; a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.play(); if (cur) cur.crossFadeTo(a, fade, false); cur = a; }
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  function addRot(name, x, y, z) { const b = bones[name]; if (!b) return; tmpQ.setFromEuler(tmpE.set(x, y, z, 'XYZ')); const w = Wb[name]; b.quaternion.multiply(w.clone().invert().multiply(tmpQ).multiply(w)); }
  const A = { speed: 0, sit: 0, cast: 0, castHold: 0, look: 0, talk: 0, wave: 0, t0: Math.random() * 10, casting: false };
  function choose() {
    if (A.cast > 0) { if (!A.casting) { A.casting = true; play('Spell_Simple_Shoot', 0.12, true); } return; }
    A.casting = false;
    if (A.sit) return play(A.talk ? 'Sitting_Talking_Loop' : 'Sitting_Idle_Loop', 0.4);
    if (A.speed > 0.15) { play(A.speed > 1.4 ? 'Jog_Fwd_Loop' : 'Walk_Loop', 0.25); cur.timeScale = A.speed > 1.4 ? A.speed / 1.6 : 0.6 + A.speed * 0.7; return; }
    play(A.talk ? 'Idle_Talking_Loop' : 'Idle_Loop', 0.35); if (cur) cur.timeScale = 1;
  }
  function pose(dt, t) {
    choose(); mixer.update(dt);
    if (A.look) { addRot('neck_01', 0, A.look * 0.35, 0); addRot('Head', 0, A.look * 0.5, 0); }
    if (A.cast > 0) { A.cast -= dt; A.castHold = Math.min(1, A.castHold + dt * 6); } else A.castHold = Math.max(0, A.castHold - dt * 1.5);
    model.position.y = -legDrop + (A.sit ? (o.sitLift ?? 0.0) : 0);
  }
  root.userData = { bones, A, attach, model, mixer, acts, play };
  root.tick = pose;
  root.setTime = (name, time) => { play(name, 0); mixer.setTime(time); };
  pose(0, 0);
  return root;
}

// ---------------------------------------------------------------- bake a posed person into static geometry
// (CPU skinning of every vertex, then grouped by material so it can be instanced)
export function bakePerson(person) {
  person.updateMatrixWorld(true);
  const inv = person.matrixWorld.clone().invert(), byMat = new Map();
  const v = new THREE.Vector3(), n = new THREE.Vector3(), sm = new THREE.Matrix4(), tm = new THREE.Matrix4(), nm = new THREE.Matrix3();
  person.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    { const n = g.attributes.position.count, c = g.attributes.color, out = new Float32Array(n * 3).fill(1);
      if (o.material.vertexColors && c) for (let k = 0; k < n; k++) { out[k * 3] = c.getX(k); out[k * 3 + 1] = c.getY(k); out[k * 3 + 2] = c.getZ(k); }
      if (c) g.deleteAttribute('color'); g.setAttribute('color', new THREE.BufferAttribute(out, 3)); }
    if (o.isSkinnedMesh) {
      o.skeleton.update(); const P = g.attributes.position, N = g.attributes.normal, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bm = o.skeleton.boneMatrices;
      const world = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld).multiply(o.bindMatrixInverse);
      for (let i = 0; i < P.count; i++) {
        sm.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
        for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (!w) continue; tm.fromArray(bm, si.getComponent(i, k) * 16); for (let e = 0; e < 16; e++) sm.elements[e] += tm.elements[e] * w; }
        sm.premultiply(world).multiply(o.bindMatrix);
        v.fromBufferAttribute(P, i).applyMatrix4(sm); P.setXYZ(i, v.x, v.y, v.z);
        if (N) { nm.getNormalMatrix(sm); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); N.setXYZ(i, n.x, n.y, n.z); }
      }
    } else g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material; if (!byMat.has(key)) byMat.set(key, []); byMat.get(key).push(g);
  });
  return [...byMat.entries()].map(([mat, gs]) => { const m2 = mat.clone(); m2.vertexColors = true; return { mat: m2, geo: mergeGeometries(gs, false) }; });
}

// an instanced crowd from a list of baked variants: [{ parts, matrices: [Matrix4...] }]
export function crowd(scene, variants) {
  const meshes = [];
  variants.forEach(vr => vr.parts.forEach(p => { const im = new THREE.InstancedMesh(p.geo, p.mat, vr.matrices.length); vr.matrices.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = true; im.castShadow = false; scene.add(im); meshes.push(im); }));
  return meshes;
}

// ---------------------------------------------------------------- the cast
export const HAIR = { auburn: '#8a3418', chestnut: '#5a3018', black: '#1c1410', blond: '#c8a050', brown: '#3e2616', red: '#a8401c', dark: '#241812' };
export async function makeWren(makeQuill) {
  const w = await makePerson({ body: 'f', skin: 'light', hair: 'Buns', hairColor: HAIR.auburn, browColor: '#7a3018', ink: 'star', cardigan: '#d9a72e', under: '#4a4458', shoes: '#6a1a22', eyeTint: '#9fd08a',
    extra(attach) {
      // a pencil tucked into her bun and a gold star clip
      const pencil = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.26, 6), std('#f2c42a', { roughness: 0.4 })); pencil.add(body);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.04, 6), std('#e8c89a')); tip.position.y = -0.15; tip.rotation.z = Math.PI; pencil.add(tip);
      const er = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.035, 8), std('#f09aa8')); er.position.y = 0.145; pencil.add(er);
      attach('Head', pencil, V(0.02, 1.76, -0.1), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0, 1.2)));
      const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.014 : 0.032; k ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      attach('Head', new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.01, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), std('#ffd25a', { metalness: 1, roughness: 0.25, emissive: '#553a00' })), V(0.09, 1.71, 0.07), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, 0)));
    } });
  // quill-wand in her right hand
  const wand = makeQuill(0.13); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -Math.PI / 2));
  w.userData.attach('hand_r', wand, V(-0.72, BIND.armY - 0.01, 0.02), q);
  const tipO = new THREE.Object3D(); tipO.position.set(0, -0.15, 0); wand.add(tipO); w.userData.wandTip = tipO;
  w.userData.wand = wand;
  return w;
}
