// Chapter 8 room: the undercroft beneath the Silent Door. One long vaulted hall running toward -z:
//   stairs down from the Door (z 16 → 11) · Theo's riddle door (z 5) · a chasm (z 1 → -9) where stone tortoises
//   rise to make a bridge · Ada's rule gate (z -12) · the Heart of Light, a round domed chamber around (0, -24)
//   with the First Word floating over a pedestal.
//   room.riddle.lock(i, k) / room.riddle.open(k)   room.turtles[i].rise(k)   room.gate.plate(i, k) / room.gate.open(k)
//   room.heart.light(k)  how bright the First Word burns (1 = full, 0 = nearly crossed out)
import * as THREE from 'three';
import * as TX from './tex.js';
import { KIT } from './rooms.js?v=12';
const { std, mesh, box, cyl, paint } = KIT;
const rnd = TX.rng(8888), V = (x, y, z) => new THREE.Vector3(x, y, z);
const glowMat = (c, i = 1.5, o = {}) => std(c, Object.assign({ emissive: c, emissiveIntensity: i, roughness: 0.4 }, o));
function grp(p, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
const brass = () => std('#c9a24a', { metalness: 0.85, roughness: 0.3 });

// carved text on a plate (rule plates, the riddle)
function plateTex(lines, w = 512, h = 256, bg = '#2a2420', fg = '#e8d8a8') {
  return paint(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const n = lines.length, room = w * (w === h ? 0.62 : 0.86); lines.forEach((l, i) => { let f = i === 0 ? 40 : 32; const st = i === 0 ? '700 ' : 'italic '; do { x.font = st + f + 'px Georgia'; f -= 2; } while (x.measureText(l).width > room && f > 12); x.fillText(l, w / 2, h / 2 + (i - (n - 1) / 2) * 52); }); });
}
// a blue-flamed brazier on a stand
function brazier(g, x, z, lights) {
  const b = grp(g, x, 0, z); cyl(b, 0.05, 0.08, 1.1, std('#3a3430', { metalness: 0.6, roughness: 0.4 }), 0, 0.55, 0, 8);
  const bowl = mesh(b, new THREE.SphereGeometry(0.3, 16, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), brass(), 0, 1.25, 0); bowl.scale.y = 0.6;
  const fl = mesh(b, new THREE.ConeGeometry(0.17, 0.5, 10), glowMat('#7ab8ff', 2.4, { transparent: true, opacity: 0.85 }), 0, 1.45, 0); fl.castShadow = false;
  if (lights) { const L = new THREE.PointLight('#8ab8ff', 2.2, 9, 1.5); L.position.set(0, 1.8, 0); b.add(L); }
  b.userData.fl = fl; return b;
}
// a stone tortoise, big enough to stand on (shell top ≈ 0.62 above its feet)
function stoneTurtle(stoneM, mossM) {
  const g = new THREE.Group();
  const shell = mesh(g, new THREE.SphereGeometry(0.95, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), stoneM, 0, 0, 0); shell.scale.set(1, 0.62, 1.18);
  mesh(g, new THREE.CylinderGeometry(0.98, 0.9, 0.16, 28), mossM, 0, 0.02, 0).scale.set(1, 1, 1.18);
  const head = mesh(g, new THREE.SphereGeometry(0.28, 16, 12), stoneM, 0, 0.12, 1.25); head.scale.set(1, 0.85, 1.2);
  for (const s of [-1, 1]) { const e = mesh(g, new THREE.SphereGeometry(0.045, 10, 8), glowMat('#ffd890', 0), s * 0.13, 0.2, 1.48); e.castShadow = false; e.userData.eye = true; }
  for (const [x, z] of [[-0.75, 0.75], [0.75, 0.75], [-0.8, -0.75], [0.8, -0.75]]) cyl(g, 0.22, 0.26, 0.5, stoneM, x, -0.2, z, 10);
  // carved spiral runes on the shell
  const runeM = std('#3a4250', { emissive: '#5aa0e0', emissiveIntensity: 0, roughness: 0.6 });
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const r = mesh(g, new THREE.TorusGeometry(0.16, 0.025, 6, 16), runeM, Math.cos(a) * 0.55, 0.48, Math.sin(a) * 0.62); r.rotation.x = -Math.PI / 2 + Math.sin(a) * 0.5; r.rotation.y = Math.cos(a) * 0.5; r.castShadow = false; }
  g.userData.glow = k => { runeM.emissiveIntensity = k * 0.55; g.traverse(m => { if (m.userData.eye) m.material.emissiveIntensity = k * 1.2; }); };
  return g;
}

export function vault() {
  const g = new THREE.Group(), W = 8, H = 7;
  const wallT = TX.stone({ color: '#5a5462', rows: 8, soot: true, repeat: [8, 2], seed: 81, strength: 4, size: 512 });
  const floorT = TX.stone({ color: '#3e3a44', color2: '#5a5460', floor: true, rows: 4, mortar: 3, bevel: 3, repeat: [3, 18], seed: 83, strength: 3, size: 512 });
  const wallM = std('#ffffff', wallT), floorM = std('#ffffff', floorT), stoneM = std('#ffffff', TX.stone({ color: '#7a7480', rows: 3, repeat: [1, 1], seed: 85, size: 256 })), mossM = std('#3a4a3a', { roughness: 1 });

  // ---- the long hall: floor in two pieces (the chasm splits it), walls, a barrel vault ceiling
  const fl1 = mesh(g, new THREE.PlaneGeometry(W, 17), floorM, 0, 0, 9.5); fl1.rotation.x = -Math.PI / 2; fl1.castShadow = false;
  const fl2 = mesh(g, new THREE.PlaneGeometry(W, 6), floorM, 0, 0, -12); fl2.rotation.x = -Math.PI / 2; fl2.castShadow = false;
  for (const s of [-1, 1]) { const w = mesh(g, new THREE.PlaneGeometry(33, H), wallM, s * W / 2, H / 2, 1.5, -s * Math.PI / 2); w.castShadow = false; }
  { const geo = new THREE.CylinderGeometry(W / 2, W / 2, 33, 24, 1, true, -Math.PI / 2, Math.PI); const v = mesh(g, geo, std('#ffffff', Object.assign({}, wallT, { side: THREE.DoubleSide })), 0, H - W / 2, 1.5); v.rotation.x = -Math.PI / 2; v.castShadow = false; }
  for (let z = 14; z >= -14; z -= 4) for (const s of [-1, 1]) { box(g, 0.5, H - 0.3, 0.5, stoneM, s * (W / 2 - 0.25), (H - 0.3) / 2, z); }

  // ---- the stairs down from the Door, which glows at the top
  for (let k = 0; k < 10; k++) box(g, 3.2, 0.3 * (k + 1), 0.5, stoneM, 0, 0.15 * (k + 1), 11.25 + k * 0.5);
  box(g, 3.2, 3.0, 2.0, stoneM, 0, 1.5, 17.0); box(g, W, H, 0.4, wallM, 0, H / 2, 18.2);
  const topDoor = mesh(g, new THREE.PlaneGeometry(1.3, 2.3), glowMat('#cfe2ff', 1.6), 0, 4.15, 17.98); topDoor.rotation.y = Math.PI; topDoor.castShadow = false;
  const topL = new THREE.PointLight('#bcd4ff', 2.2, 10, 1.4); topL.position.set(0, 4.4, 14.6); g.add(topL);
  box(g, 0.4, 7, 6, stoneM, -1.8, 3.5, 13.6); box(g, 0.4, 7, 6, stoneM, 1.8, 3.5, 13.6);

  // ---- Theo's riddle door: a round stone door in a wall across the hall, with three rune-locks
  const rw = grp(g, 0, 0, 5);
  for (const [w, x] of [[2.0, -3.0], [2.0, 3.0]]) box(rw, w, H, 0.6, wallM, x, H / 2, 0);
  box(rw, 4.0, H - 4.2, 0.6, wallM, 0, 4.2 + (H - 4.2) / 2, 0);
  const rdoor = grp(rw, 0, 2.05, 0.05); const disc = mesh(rdoor, new THREE.CylinderGeometry(1.95, 1.95, 0.4, 40), stoneM, 0, 0, 0); disc.rotation.x = Math.PI / 2;
  const rface = mesh(rdoor, new THREE.CircleGeometry(1.55, 40), std('#ffffff', { map: plateTex(['TWO WORDS SOUND AS ONE.', 'Spell the one I mean,', 'and I will let you pass.'], 512, 512, '#3a3440', '#d8d0c0'), roughness: 0.9 }), 0, 0, 0.21); rface.castShadow = false;
  const locks = [-1, 0, 1].map(i => { const m = glowMat('#ffd890', 0); const r = mesh(rdoor, new THREE.TorusGeometry(0.2, 0.05, 8, 24), m, i * 0.62, 1.02 - Math.abs(i) * 0.14, 0.24); r.castShadow = false; return m; });
  const riddleL = new THREE.PointLight('#ffd890', 0, 6, 1.6); riddleL.position.set(0, 2.2, 1.6); rw.add(riddleL);
  const riddle = { door: rdoor, lock(i, k) { locks[i].emissiveIntensity = k * 2.4; riddleL.intensity = locks.reduce((a, m) => a + m.emissiveIntensity, 0) * 0.4; }, open(k) { rdoor.position.y = 2.05 - k * 4.3; } };

  // ---- the chasm, with stone tortoises asleep far below
  const abyss = mesh(g, new THREE.BoxGeometry(W, 0.1, 10), new THREE.MeshBasicMaterial({ color: '#05060c' }), 0, -14, -4); abyss.castShadow = false;
  for (const s of [-1, 1]) { const cw = mesh(g, new THREE.PlaneGeometry(10, 14), wallM, s * W / 2, -7, -4, -s * Math.PI / 2); cw.castShadow = false; }
  for (const z of [1, -9]) { const lip = mesh(g, new THREE.PlaneGeometry(W, 14), wallM, 0, -7, z, z > 0 ? Math.PI : 0); lip.castShadow = false; }
  const mist = mesh(g, new THREE.PlaneGeometry(W, 10), new THREE.MeshBasicMaterial({ map: TX.glowSprite('rgba(120,150,220,0.9)', 'rgba(60,80,160,0.3)'), transparent: true, opacity: 0.5, depthWrite: false }), 0, -3.5, -4); mist.rotation.x = -Math.PI / 2; mist.castShadow = false;
  const turtles = [0, -2, -4, -6, -8].map((z, i) => { const t = stoneTurtle(stoneM, mossM); t.position.set((i % 2 ? 0.25 : -0.25), -9, z); t.rotation.y = Math.PI + (i % 2 ? 0.12 : -0.12); g.add(t);
    t.userData.glow(0); t.rise = k => { t.position.y = -9 + k * 8.62; t.userData.glow(Math.min(1, k * 1.4)); }; return t; });

  // ---- Ada's rule gate: a brass portcullis with three rule plates beside it
  const gate = grp(g, 0, 0, -12);
  for (const s of [-1, 1]) box(gate, 2.2, H, 0.8, wallM, s * 2.9, H / 2, 0);
  box(gate, 3.6, H - 4.0, 0.8, wallM, 0, 4.0 + (H - 4.0) / 2, 0);
  const bars = grp(gate, 0, 0, 0); for (let k = 0; k < 7; k++) cyl(bars, 0.05, 0.05, 4.0, brass(), -1.5 + k * 0.5, 2.0, 0, 8); for (const y of [0.8, 2.0, 3.2]) box(bars, 3.4, 0.1, 0.1, brass(), 0, y, 0);
  const rules = [['RULE THE FIRST', 'I before E,', 'except after C.'], ['RULE THE SECOND', 'Short and sweet?', 'Double before -ING.'], ['RULE THE THIRD', 'Y turns to I', 'when you add -ES.']];
  const plates = rules.map((r, i) => { const pg = grp(gate, -1.95 + i * 1.95, 5.0, 0.42); const glow = glowMat('#ffd890', 0); mesh(pg, new THREE.BoxGeometry(1.75, 0.95, 0.06), glow, 0, 0, -0.04).castShadow = false;
    mesh(pg, new THREE.PlaneGeometry(1.6, 0.8), std('#ffffff', { map: plateTex(r), roughness: 0.7 }), 0, 0, 0.0).castShadow = false; return glow; });
  const gateObj = { g: gate, plate(i, k) { plates[i].emissiveIntensity = k * 0.5; }, open(k) { bars.position.y = k * 4.2; } };

  // ---- the Heart of Light: a round domed chamber, a pedestal, and the First Word floating over it
  const HC = V(0, 0, -24), HR = 10;
  const hf = mesh(g, new THREE.CircleGeometry(HR, 48), floorM, HC.x, 0.001, HC.z); hf.rotation.x = -Math.PI / 2; hf.castShadow = false;
  { const ring = mesh(g, new THREE.CylinderGeometry(HR, HR, 9, 48, 1, true), std('#ffffff', Object.assign({}, wallT, { side: THREE.BackSide })), HC.x, 4.5, HC.z); ring.castShadow = false;
    const dome = mesh(g, new THREE.SphereGeometry(HR, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), std('#1a1828', { side: THREE.BackSide, roughness: 1 }), HC.x, 9, HC.z); dome.scale.y = 0.6; dome.castShadow = false;
    // runes of light painted round the dome
    const rt = paint(4096, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(190,215,255,0.9)'; const words = 'LIGHT · MEMORY · COURAGE · TIME · TRUTH · VOICE · HOME · TOGETHER · '; let f = 120; do { x.font = '700 ' + f + 'px Georgia'; f -= 4; } while (x.measureText(words).width > w); x.textBaseline = 'middle'; x.fillText(words, (w - x.measureText(words).width) / 2, h / 2); });
    rt.wrapS = THREE.RepeatWrapping; rt.repeat.x = -2;
    const band = mesh(g, new THREE.CylinderGeometry(HR - 0.05, HR - 0.05, 0.9, 64, 1, true), new THREE.MeshBasicMaterial({ map: rt, transparent: true, side: THREE.BackSide, depthWrite: false }), HC.x, 7.6, HC.z); band.castShadow = false; }
  // a gap in the ring where the hall comes in, faked with the hall walls reaching in
  const cols = []; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 10; if (Math.abs(Math.cos(a)) < 0.3 && Math.sin(a) > 0) continue;
    cols.push(cyl(g, 0.45, 0.55, 8.6, stoneM, HC.x + Math.sin(a) * (HR - 1.6), 4.3, HC.z + Math.cos(a) * (HR - 1.6), 14)); }
  const ped = grp(g, HC.x, 0, HC.z); cyl(ped, 1.2, 1.5, 0.4, stoneM, 0, 0.2, 0, 24); cyl(ped, 0.45, 0.6, 1.1, stoneM, 0, 0.95, 0, 16); cyl(ped, 0.75, 0.55, 0.15, brass(), 0, 1.55, 0, 24);
  // the First Word: a sphere of light with LIGHT written round it in a slowly turning ring
  const orbM = glowMat('#ffe8b0', 1.2, { transparent: true, opacity: 0.95 }), orb = mesh(ped, new THREE.SphereGeometry(0.34, 32, 24), orbM, 0, 2.6, 0); orb.castShadow = false;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(255,250,230,1)', 'rgba(255,220,150,0.45)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(1.7); halo.position.y = 2.6; ped.add(halo);
  const wt = paint(1024, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff0c8'; x.font = '700 84px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffc860'; x.shadowBlur = 20; for (let k = 0; k < 3; k++) x.fillText('LIGHT', w * (k + 0.5) / 3, h / 2); });
  const wordRing = mesh(ped, new THREE.CylinderGeometry(0.95, 0.95, 0.32, 48, 1, true), new THREE.MeshBasicMaterial({ map: wt, transparent: true, side: THREE.FrontSide, depthWrite: false, color: '#e8d0a0' }), 0, 2.6, 0); wordRing.castShadow = false;
  const heartL = new THREE.PointLight('#ffe2b0', 3.4, 22, 1.3); heartL.position.set(0, 3.2, 0); ped.add(heartL);
  const heart = { HC, orb, halo, ped, k: 1, light(k) { this.k = k; orbM.emissiveIntensity = 0.15 + k * 1.05; orbM.opacity = 0.35 + k * 0.6; halo.material.opacity = k * 0.5; heartL.intensity = 0.4 + k * 3.0; wordRing.material.opacity = 0.25 + k * 0.75; orb.scale.setScalar(0.6 + k * 0.4); } };

  // ---- braziers and light
  const braz = []; for (const [x, z, L] of [[-3.0, 9.5, true], [3.0, 9.5, false], [-3.0, 2.2, true], [3.0, 2.2, false], [-3.0, -10.0, true], [3.0, -10.0, true], [-6.5, -18, true], [6.5, -18, true], [-6.5, -30, false], [6.5, -30, false]]) braz.push(brazier(g, x, z, L));
  g.add(new THREE.HemisphereLight(0x4a5470, 0x141018, 0.7));
  const key = new THREE.DirectionalLight(0x9aa8d0, 0.35); key.position.set(4, 20, 10); key.target.position.set(0, 0, -6); g.add(key, key.target);

  const tick = (dt, t) => {
    braz.forEach((b, i) => { const f = b.userData.fl; f.scale.set(1 + Math.sin(t * 9 + i) * 0.08, 1 + Math.sin(t * 13 + i * 2) * 0.12, 1); });
    wordRing.rotation.y = t * 0.35; orb.position.y = 2.6 + Math.sin(t * 1.3) * 0.06; halo.position.y = orb.position.y;
    mist.material.opacity = 0.4 + Math.sin(t * 0.8) * 0.1;
  };
  return {
    g, tick, riddle, turtles, gate: gateObj, heart, topDoor,
    spots: { wren: [0, 0, 10.4, Math.PI] },
    shots: {
      stairs: [[1.6, 1.7, 6.8], [0, 2.6, 14.0]], riddle: [[0.7, 2.1, 12.2], [0, 2.0, 5.0]], riddleClose: [[0, 2.3, 9.2], [0, 3.0, 5.0]],
      chasm: [[2.6, 2.8, 4.2], [0, -1.5, -4.5]], bridge: [[-2.3, 2.0, 3.8], [0.4, -0.3, -5.0]],
      gate: [[0.8, 2.2, -5.8], [0, 3.6, -12.0]], plates: [[0.0, 4.4, -6.2], [0, 5.15, -12.0]],
      heart: [[2.8, 2.6, -14.6], [0, 2.2, -24]], orb: [[1.6, 2.4, -21.0], [0, 2.6, -24]], wide: [[5.5, 4.0, -15.5], [0, 2.4, -25]],
    },
  };
}
