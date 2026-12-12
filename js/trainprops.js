// Things the friends carry on the Lantern Line: Ada's very thick book and Mibs's backpack.
import * as THREE from 'three';
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

// A thick book lying open, pages up (+y), its top edge pointing away from the reader (+z).
export function makeOpenBook(cover = '#7a2430') {
  const g = new THREE.Group(), cv = std(cover, { roughness: 0.6 }), edge = std('#e9dcb8');
  const c = document.createElement('canvas'); c.width = 128; c.height = 170; const x = c.getContext('2d');
  x.fillStyle = '#f6eed6'; x.fillRect(0, 0, 128, 170); x.fillStyle = '#5a5048';
  for (let i = 0; i < 17; i++) { const w = i % 6 === 5 ? 50 : 96 - (i * 7) % 13; x.fillRect(14, 14 + i * 8.6, w, 2.4); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const page = std('#ffffff', { map: tex, roughness: 0.95 });
  for (const s of [-1, 1]) {
    const half = new THREE.Group(); half.rotation.z = s * 0.2; g.add(half);          // the two halves rise away from the spine
    put(half, new THREE.BoxGeometry(0.135, 0.008, 0.19), cv, s * 0.0675, 0, 0);
    put(half, new THREE.BoxGeometry(0.124, 0.028, 0.176), [edge, edge, page, edge, edge, edge], s * 0.063, 0.018, 0).rotation.y = Math.PI;
  }
  put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.19, 10), cv, 0, 0, 0).rotation.x = Math.PI / 2;
  return g;
}

// Put an open book in someone's hands. They hold it (the 'read' gesture) and look down at it until lookUp() is called.
// Returns { book, tick, lookUp, lookDown }: add tick to the story's tickers so the book follows the hands.
export function holdBook(p, cover) {
  const book = makeOpenBook(cover), A = p.userData.A, hum = p.userData.vrm.humanoid, L = hum.getRawBoneNode('leftHand'), R = hum.getRawBoneNode('rightHand');
  const a = new THREE.Vector3(), b = new THREE.Vector3(); p.add(book); A.gesture = 'read'; A.tilt = -0.75;
  book.rotation.x = -0.6;                                                             // tipped up toward her face
  const tick = () => { p.updateWorldMatrix(true, true); p.worldToLocal(L.getWorldPosition(a)); p.worldToLocal(R.getWorldPosition(b)); book.position.copy(a).add(b).multiplyScalar(0.5); book.position.y += 0.015; book.position.z += 0.055; };
  return { book, tick, lookUp: () => { A.tilt = 0; }, lookDown: () => { A.tilt = -0.75; } };
}

// A stuffed school backpack, standing up, its front pocket facing +z.
export function makeBackpack(col = '#2f7a5a') {
  const g = new THREE.Group(), cloth = std(col, { roughness: 0.95 }), dark = std('#1f5340', { roughness: 0.95 }), brass = std('#c9a24a', { metalness: 0.8, roughness: 0.35 }), strap = std('#6a4426');
  const body = put(g, new THREE.CapsuleGeometry(0.115, 0.13, 8, 20), cloth, 0, 0.165, 0); body.scale.set(1.15, 0.9, 0.78);
  const pocket = put(g, new THREE.CapsuleGeometry(0.07, 0.05, 6, 16), dark, 0, 0.1, 0.075); pocket.scale.set(1.2, 0.85, 0.5);
  const flap = put(g, new THREE.SphereGeometry(0.125, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dark, 0, 0.235, 0.004); flap.scale.set(1.12, 0.5, 0.85);
  for (const s of [-1, 1]) { put(g, new THREE.BoxGeometry(0.018, 0.11, 0.008), strap, s * 0.05, 0.2, 0.1).rotation.x = -0.1; put(g, new THREE.BoxGeometry(0.026, 0.02, 0.012), brass, s * 0.05, 0.16, 0.107); }
  const loop = put(g, new THREE.TorusGeometry(0.028, 0.007, 8, 16, Math.PI), strap, 0, 0.292, -0.03); loop.rotation.y = 0;
  return g;
}
