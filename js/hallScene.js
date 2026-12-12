// The Hall of Echoes preview (index.html#hall): Wren and her friends at the Inking feast, with spelling magic.
import { seatOn } from './seat.js?v=22';
import * as THREE from 'three';
import { makeEngine } from './engine.js';
import { buildHall } from './hall.js';
import { makeQuill } from './hall.js';
import { preloadChars, makePerson, bakePerson, crowd, HAIR } from './chars.js';
import { INKS } from './tex.js';
import { makeFX, makeSpellUI } from './spell.js?v=20';
import { WORDS } from './block.js';
const SEAT_OUT = 1.02, SEAT_Y = 0.36;
import { makeVRMPerson } from './vrm.js?v=30';
import { music } from './music.js?v=21';
music.cue('hall');

const E = makeEngine(document.getElementById('c'));
const hall = buildHall(E);
document.getElementById('loading').textContent = 'Waking the students...';
await preloadChars();
// Wren and her friends are VRoid models (assets/vrm), animated with the shared clip library
const wren = await makeVRMPerson('assets/vrm/wren.vrm?v=2', { smile: 0.3 }); wren.position.set(0, 0, 9); wren.rotation.y = Math.PI; E.scene.add(wren);
{ // the casting clip raises her LEFT hand, so the quill lives there
  const wand = makeQuill(0.13); wand.quaternion.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); wand.position.set(0.07, -0.01, 0.025);
  wren.userData.vrm.humanoid.getNormalizedBoneNode('leftHand').add(wand); const tip = new THREE.Object3D(); tip.position.set(0, -0.15, 0); wand.add(tip); wren.userData.wandTip = tip; wren.userData.wand = wand; }
// friends on the open stretch of the Star Ink bench (hall.js leaves x 3.2, inner side, z 6 to 13 empty for them)
const friends = [];
for (const [f, z, talk] of [['ada', 6.75, 1], ['mibs', 7.8, 0], ['theo', 8.85, 1], ['cordelia', 12.0, 0]]) {
  const p = await makeVRMPerson('assets/vrm/' + f + '.vrm?v=2', { smile: f === 'cordelia' ? 0.05 : 0.3 });
  p.position.set(3.2 - SEAT_OUT, SEAT_Y, z); p.rotation.y = Math.PI / 2; p.userData.A.talk = talk; p.name = f;
  E.scene.add(p); seatOn(p, 2.24, z, 0.505, Math.PI / 2); friends.push(p);
}
E.kidMeshes.forEach(m => m.visible = false);

// ---- a seated crowd: a few dozen distinct students per house, baked and instanced
{
  const skins = [['light', null], ['light', '#fff0e6'], ['dark', null], ['dark', '#ffe6d0'], ['light', '#f4dcc4'], ['dark', '#d8c0b0']];
  const hairsF = [['Long', HAIR.black], ['Buns', HAIR.brown], ['Long', HAIR.blond], ['BuzzedFemale', HAIR.dark], ['Long', HAIR.red], ['Buns', HAIR.chestnut]];
  const hairsM = [['SimpleParted', HAIR.brown], ['Buzzed', HAIR.black], ['SimpleParted', HAIR.blond], ['SimpleParted', HAIR.dark], ['Buzzed', HAIR.chestnut], ['SimpleParted', HAIR.red]];
  const variants = []; let vi = 0;
  for (const ink of ['ember', 'tide', 'star', 'moss']) {
    const seats = hall.kids.filter(k => k.ink === ink), mine = [];
    for (let k = 0; k < 6; k++) {
      const f = k % 2 === 0, sk = skins[(k + vi) % skins.length], hr = (f ? hairsF : hairsM)[(k * 5 + vi) % 6];
      const p = await makePerson({ body: f ? 'f' : 'm', skin: sk[0], tint: sk[1], hair: hr[0], hairColor: hr[1], ink, cardigan: ['#8a8a96', '#a84a3a', '#4a6a8a', '#7a8a5a'][k % 4], kidScale: 0.74 + (k % 3) * 0.03 });
      p.userData.A.sit = 1; p.userData.A.talk = k % 2; p.userData.A.look = (k % 3 - 1) * 0.4; p.setTime(k % 2 ? 'Sitting_Talking_Loop' : 'Sitting_Idle_Loop', k * 0.83); p.tick(0, 0);
      mine.push({ parts: bakePerson(p), matrices: [], s: p.scale.x }); vi++;
    }
    seats.forEach((st, i) => { const v = mine[(i * 7 + (st.s > 0 ? 3 : 0)) % mine.length], ry = st.s > 0 ? -Math.PI / 2 : Math.PI / 2;
      v.matrices.push(new THREE.Matrix4().compose(new THREE.Vector3(st.x + st.s * 1.02, 0.36, st.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + (Math.random() - 0.5) * 0.25, 0)), new THREE.Vector3().setScalar(v.s))); });
    variants.push(...mine);
  }
  E.crowd = crowd(E.scene, variants);
}
const fx = makeFX(E, hall, () => wren);
const ui = makeSpellUI(WORDS, fx);

// ---------------------------------------------------------------- camera: follow behind, drag to look around
const cam = { yaw: 0, pitch: 0.2, dist: 4.6, target: new THREE.Vector3() };
let moveTo = null; const keys = {};
function camUpdate(dt, t) {
  const sh = fx.state.shake, h = wren.position;
  cam.target.lerp(new THREE.Vector3(h.x, 0.95, h.z), 1 - Math.pow(0.001, dt));
  const casting = wren.userData.A.castHold > 0.2, d = cam.dist * (casting ? 1.25 : 1), p = cam.pitch + (casting ? 0.08 : 0);
  const want = new THREE.Vector3(cam.target.x + Math.sin(cam.yaw) * Math.cos(p) * d, cam.target.y + Math.sin(p) * d + 0.6, cam.target.z + Math.cos(cam.yaw) * Math.cos(p) * d);
  E.camera.position.lerp(want, 1 - Math.pow(0.002, dt));
  // while the spelling panel is up, shift the frame so Wren sits above it
  const pc = document.getElementById('panel').classList, panelUp = !pc.contains('closed') && !pc.contains('away') ? 1 : 0; cam.off = (cam.off || 0) + (panelUp - (cam.off || 0)) * Math.min(1, dt * 4);
  if (cam.off > 0.001) E.camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.24 * cam.off, innerWidth, innerHeight); else E.camera.clearViewOffset();
  E.camera.lookAt(cam.target.x + (Math.random() - 0.5) * sh * 0.3, cam.target.y + 0.4 + (Math.random() - 0.5) * sh * 0.3, cam.target.z);
}

// ---------------------------------------------------------------- input: tap to walk, drag to turn the camera
const canvas = E.renderer.domElement, ray = new THREE.Raycaster(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 8) down.moved = true; if (down.moved) { cam.yaw = down.yaw - dx * 0.006; cam.pitch = Math.max(-0.05, Math.min(0.9, down.pitch + dy * 0.004)); } });
canvas.addEventListener('pointerup', e => {
  if (down && !down.moved) {
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), E.camera);
    const p = new THREE.Vector3(); if (ray.ray.intersectPlane(floorPlane, p)) { moveTo = nearestWalkable(p); marker.position.set(moveTo.x, 0.03, moveTo.z); marker.userData.t = 0; marker.visible = true; }
  }
  down = null;
});
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
function nearestWalkable(p) { if (hall.walkable(p.x, p.z)) return p.clone(); for (let r = 0.3; r < 4; r += 0.3) for (let a = 0; a < 6.28; a += 0.4) { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (hall.walkable(x, z)) return new THREE.Vector3(x, 0, z); } return wren.position.clone(); }
const marker = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.34, 32), new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, depthWrite: false })); marker.rotation.x = -Math.PI / 2; marker.visible = false; E.scene.add(marker);

function moveUpdate(dt) {
  const A = wren.userData.A; let dir = null;
  const kx = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0), kz = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
  const panelOpen = !document.getElementById('panel').classList.contains('closed');
  if ((kx || kz) && !panelOpen) { moveTo = null; dir = new THREE.Vector3(kx, 0, kz).applyAxisAngle(new THREE.Vector3(0, 1, 0), cam.yaw).normalize(); }
  else if (moveTo) { const d = moveTo.clone().sub(wren.position); d.y = 0; if (d.length() < 0.12) { moveTo = null; marker.visible = false; } else dir = d.normalize(); }
  if (A.castHold > 0.3) dir = null;
  const sp = 2.1;
  if (dir) {
    const nx = wren.position.x + dir.x * sp * dt, nz = wren.position.z + dir.z * sp * dt;
    if (hall.walkable(nx, nz)) wren.position.set(nx, 0, nz); else if (hall.walkable(nx, wren.position.z)) wren.position.x = nx; else if (hall.walkable(wren.position.x, nz)) wren.position.z = nz; else moveTo = null;
    const want = Math.atan2(dir.x, dir.z); let dy = want - wren.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); wren.rotation.y += dy * Math.min(1, dt * 10);
    A.speed = Math.min(1, A.speed + dt * 5);
    // the camera drifts back behind her as she walks
    let cy = (wren.rotation.y + Math.PI) - cam.yaw; cy = Math.atan2(Math.sin(cy), Math.cos(cy)); if (!down) cam.yaw += cy * dt * 0.8;
  } else A.speed = Math.max(0, A.speed - dt * 6);
  if (marker.visible) { marker.userData.t += dt; marker.scale.setScalar(1 + Math.sin(marker.userData.t * 6) * 0.1); }
}

// ---------------------------------------------------------------- classmates chatting (bee words in bold)
const LINES = [
  'This <b>banquet</b> is <b>astounding</b>. I’ve had four pies and a whole <b>goblet</b> of pumpkin fizz.',
  'They say the Founders <b>bewitched</b> the ceiling. On a clear night you can see a <b>meteor</b> go by.',
  'Don’t touch the <b>candelabrum</b>. Last year it bit a prefect.',
  'Every <b>neophyte</b> gets Inked tonight. I hope I get Ember!',
  'My gran says there’s an <b>undercroft</b> under the castle with a door nobody can open.',
  'A <b>stowaway</b> rode the Lantern Line in somebody’s trunk. It was a goat.',
  'Shh! The Archmistress is about to begin the <b>convocation</b>.',
  'Isn’t it all <b>frabjous</b>? That’s my new favorite word.',
  'My paper crane brought me a <b>missive</b> from home. Mum says, “eat a vegetable.”',
  'Professor Quibble’s eyebrows are still singed. <b>Reckless</b> spellwork, he says. Worth it, he says.',
];
const bub = document.getElementById('bubble'); let bubT = 0, bubKid = null, lineI = 0, quietT = 2;
function chatUpdate(dt) {
  quietT -= dt; bubT -= dt;
  if (bubT <= 0 && bubKid) { bub.classList.remove('show'); bubKid = null; quietT = 1.2; }
  if (!bubKid && quietT <= 0) {
    let best = null, bd = 3.2; hall.kids.forEach(k => { const d = Math.hypot(k.x + k.s * 1.05 - wren.position.x, k.z - wren.position.z); if (d < bd) { bd = d; best = k; } });
    if (best) { bubKid = best; bubT = 4.2; bub.innerHTML = LINES[lineI++ % LINES.length]; bub.classList.add('show'); best.look = Math.atan2(wren.position.x - best.x, wren.position.z - best.z) - (best.s > 0 ? -Math.PI / 2 : Math.PI / 2); setTimeout(() => { best.look = null; }, 4000); }
    else quietT = 0.5;
  }
  if (bubKid) { const p = new THREE.Vector3(bubKid.x + bubKid.s * 1.0, 1.55, bubKid.z).project(E.camera); const bw = bub.offsetWidth / 2 + 12, bh = bub.offsetHeight + 16; bub.style.left = Math.max(bw, Math.min(innerWidth - bw, (p.x + 1) / 2 * innerWidth)) + 'px'; bub.style.top = Math.max(bh + 60, Math.min(innerHeight - 20, (1 - p.y) / 2 * innerHeight)) + 'px'; bub.style.opacity = p.z < 1 ? '' : 0; }
}

// ---------------------------------------------------------------- main loop
E.onUpdate((dt0, t) => {
  const dt = dt0 * fx.state.slow;
  hall.update(dt, t); wren.tick(dt, t); friends.forEach(p => p.tick(dt, t)); fx.update(dt); moveUpdate(dt); camUpdate(dt0, t); chatUpdate(dt0);
  document.getElementById('perf').textContent = E.Q.fps ? `${E.Q.fps} fps · ${E.Q.pr}x` : '';
});
E.camera.position.set(0, 4, 16);
// a soft fill light that rides with the camera so faces stay readable
const fill = new THREE.PointLight(0xffe6d0, 2.2, 7, 1.5); fill.position.set(0.6, 0.6, 0); E.camera.add(fill); E.scene.add(E.camera);

document.getElementById('start').onclick = () => { document.getElementById('title').classList.add('gone'); document.getElementById('spellOpen').classList.remove('hide'); };
document.getElementById('spellOpen').onclick = () => { ui.open(); document.getElementById('spellOpen').classList.add('hide'); };
document.getElementById('closeP').onclick = () => { ui.close(); document.getElementById('spellOpen').classList.remove('hide'); };
document.getElementById('loading').remove();
window.__W = { E, hall, wren, friends, fx, ui, cam };
