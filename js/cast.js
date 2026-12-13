// Every person in Book 1, by id. Models are VRoid exports in assets/vrm (projects in models/vroid).
// meet(id, opts) loads one and applies its look: Ink colors for students, a violet robe for the
// Archmistress, a see-through glow for Professor Thimble, a bigger Hilda Brack.
import * as THREE from 'three';
import { makeVRMPerson } from './vrm.js?v=32';

const V = 'v=1';
export const INK = { ember: '#b8322a', tide: '#1f8a86', starlight: '#6a4ab0', moss: '#3d7a34' };

export const PEOPLE = {
  // the friends and the rival
  wren: { url: 'wren.vrm?v=2', name: 'Wren', kid: true, smile: 0.3 },
  theo: { url: 'theo.vrm?v=2', name: 'Theo', kid: true },
  mibs: { url: 'mibs.vrm?v=2', name: 'Mibs', kid: true },
  ada: { url: 'ada.vrm?v=2', name: 'Ada', kid: true },
  cordelia: { url: 'cordelia.vrm?v=2', name: 'Cordelia', kid: true, smile: 0.1 },
  // home and Maple Street
  mom: { url: 'mom.vrm?v=1', name: 'Mom' },
  dad: { url: 'dad.vrm?v=1', name: 'Dad', smile: 0.35 },
  delgado: { url: 'delgado.vrm?v=1', name: 'Mr. Delgado' },
  pruitt: { url: 'pruitt.vrm?v=1', name: 'Ms. Pruitt', smile: 0.1 },
  gus: { url: `gus.vrm?${V}`, name: 'Gus', kid: true },
  'kid-a': { url: `kid-a.vrm?${V}`, name: 'Priya', kid: true },
  'kid-b': { url: `kid-b.vrm?${V}`, name: 'Owen', kid: true },
  'kid-c': { url: `kid-c.vrm?${V}`, name: 'Lucy', kid: true },
  'kid-d': { url: `kid-d.vrm?${V}`, name: 'Malik', kid: true },
  // the Lantern Line and the town
  bellweather: { url: `bellweather.vrm?${V}`, name: 'Mr. Bellweather', smile: 0.35, tops: '#1e2a4a' },
  librarian: { url: `librarian.vrm?${V}`, name: 'Mrs. Okafor-Lind' },
  'towns-m': { url: `towns-m.vrm?${V}`, name: 'A townsman' },
  'towns-f': { url: `towns-f.vrm?${V}`, name: 'A townswoman' },
  grandma: { url: `grandma.vrm?${V}`, name: 'Grandma Rosalind', smile: 0.35 },
  // Quillmoor
  vale: { url: `vale.vrm?${V}`, name: 'Archmistress Vale', smile: 0.2, tops: '#3e2f78' },
  quibble: { url: `quibble.vrm?${V}`, name: 'Professor Quibble', smile: 0.45 },
  brack: { url: `brack.vrm?${V}`, name: 'Hilda Brack', smile: 0.4, scale: 1.3 },
  nightingale: { url: `nightingale.vrm?${V}`, name: 'Professor Nightingale', smile: 0, tops: '#2e2a36' },
  ashgrove: { url: `ashgrove.vrm?${V}`, name: 'Professor Ashgrove', smile: 0.4 },
  thimble: { url: `thimble.vrm?${V}`, name: 'Professor Thimble', ghost: true },
  fernhollow: { url: `fernhollow.vrm?${V}`, name: 'Professor Fernhollow', smile: 0.35 },
  wexley: { url: `wexley.vrm?${V}`, name: 'Coach Wexley', smile: 0.3 },
  // Quillmoor students: pass { ink: 'ember' | 'tide' | 'starlight' | 'moss' }
  'stu-a': { url: `stu-a.vrm?${V}`, name: 'A student', kid: true },
  'stu-b': { url: `stu-b.vrm?${V}`, name: 'A student', kid: true },
  'stu-c': { url: `stu-c.vrm?${V}`, name: 'A student', kid: true },
  'stu-d': { url: `stu-d.vrm?${V}`, name: 'A student', kid: true },
};
export const STUDENTS = ['stu-a', 'stu-b', 'stu-c', 'stu-d'];
export const CLASSMATES = ['kid-a', 'kid-b', 'kid-c', 'kid-d'];

// Recolor a cloth texture into one color, keeping its folds and pattern (white shirts are left alone).
const recolored = new Map();
function recolor(tex, hex) {
  const key = tex.uuid + hex; if (recolored.has(key)) return recolored.get(key);
  const img = tex.image, w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h), px = d.data;
  let sum = 0, n = 0; for (let i = 0; i < px.length; i += 16) if (px[i + 3] > 8) { sum += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11; n++; }
  const mean = n ? sum / n / 255 : 0.5; if (mean > 0.88) { recolored.set(key, null); return null; }   // a white shirt: keep it
  const c = new THREE.Color(hex).convertLinearToSRGB();
  for (let i = 0; i < px.length; i += 4) {
    const l = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, k = Math.min(1.25, Math.max(0.25, 0.85 + (l - mean) * 1.6));
    px[i] = Math.min(255, c.r * 255 * k); px[i + 1] = Math.min(255, c.g * 255 * k); px[i + 2] = Math.min(255, c.b * 255 * k);
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = tex.colorSpace; t.flipY = tex.flipY; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.channel = tex.channel;
  recolored.set(key, t); return t;
}
function tint(p, hex, test = /Tops|Tie|Onepiece/) {
  p.userData.model.traverse(m => {
    if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach(mt => { if (!test.test(mt.name) || !mt.map) return; const t = recolor(mt.map, hex); if (t) { mt.map = t; if (mt.shadeMultiplyTexture) mt.shadeMultiplyTexture = t; mt.needsUpdate = true; } });
  });
}
// see-through, but only as far as his clothes: each layer writes depth and the clothes are drawn first, so the plain model
// underneath them never shows
function ghostly(p) {
  const layer = n => /Tops|Onepiece|Accessory/.test(n) ? 2 : /Bottoms|Shoes/.test(n) ? 3 : /Hair/i.test(n) ? 3 : /Body/.test(n) ? 4 : /Face_00_SKIN/.test(n) ? 4 : /Highlight/.test(n) ? 7 : /Iris/.test(n) ? 6 : /EyeWhite/.test(n) ? 5 : 8;
  p.userData.model.traverse(m => {
    if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach(mt => {
      if (mt.isOutline) { mt.visible = false; return; }
      const solid = layer(mt.name) <= 4;
      mt.transparent = true; mt.depthWrite = solid; mt.opacity = 0.62; if (mt.uniforms?.opacity) mt.uniforms.opacity.value = 0.62;
      if (mt.color) mt.color.multiply(new THREE.Color('#bfe0ff')); if (mt.shadeColorFactor) mt.shadeColorFactor.multiply(new THREE.Color('#9fc4ea')); if (mt.emissive) mt.emissive.set('#2e567e');
      mt.needsUpdate = true;
    });
    m.castShadow = false; m.renderOrder = layer(mats[0].name);
  });
}

// meet('quibble') / meet('stu-b', { ink: 'moss' }) -> a posed, animated person (root Group)
export async function meet(id, o = {}) {
  const P = PEOPLE[id]; if (!P) throw new Error('no such person: ' + id);
  const p = await makeVRMPerson('assets/vrm/' + P.url, { smile: o.smile ?? P.smile ?? 0.25 });
  if (P.scale) p.userData.model.scale.setScalar(P.scale);
  if (P.tops) tint(p, P.tops, /Tops/);
  if (o.ink) tint(p, INK[o.ink] || o.ink);
  if (P.ghost) ghostly(p);
  p.userData.id = id; p.userData.who = P.name;
  return p;
}
