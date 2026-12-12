// Put a seated character properly ON a chair.
// The sitting animations move the hips well behind and above a character's root, by a different amount for
// every body, so a root placed "on the seat" leaves them sunk into the chair back with their feet in the
// cushion. seatOn() poses the character, measures where the hip joints actually are, and moves the root so
// the hip joints sit just above the seat top, a little back from its centre.
import * as THREE from 'three';

const v = new THREE.Vector3();
export function seatOn(p, x, z, top, ry, { thigh = null, back = 0.04 } = {}) {
  p.rotation.y = ry; p.userData.A.sit = 1;
  for (let k = 0; k < 4; k++) p.tick?.(0.4, k * 0.4);   // let the sitting pose blend all the way in before measuring
  p.updateWorldMatrix(true, true);
  const hips = []; p.traverse(b => { if (/^J_Bip_[LR]_UpperLeg$/.test(b.name)) hips.push(b); });
  if (hips.length < 2) return p;
  const h = new THREE.Vector3(); hips.forEach(b => h.add(b.getWorldPosition(v))); h.multiplyScalar(0.5);
  if (p.parent) p.parent.worldToLocal(h);   // x, z and top are in the parent's space (a rocking boat, say)
  const r = thigh ?? 0.07;
  const tx = x - Math.sin(ry) * back, tz = z - Math.cos(ry) * back;
  p.position.x += tx - h.x; p.position.z += tz - h.z; p.position.y += top + r - h.y;
  return p;
}

// A speaker's face follows what they say (unless the line sets a face by hand, which always wins).
export function moodOf(html) {
  const t = html.replace(/<[^>]+>/g, '');
  if (/\b(sorry|miss(ed)?|lost|gone|afraid|scared|alone|cry|crying|sad|goodbye|worried|frightened|hurt|forgot|never again)\b/i.test(t)) return { sad: 0.55, happy: 0 };
  if (/\b(how dare|enough|unacceptable|stop it|get out|furious|you’ll pay)\b/i.test(t)) return { angry: 0.55, happy: 0 };
  if (/\b(ha|haha|hooray|brilliant|wonderful|amazing|yes|love|best|hug|thank you|thanks|perfect|hello|welcome|congratulations|cheer)\b/i.test(t)) return { happy: 0.85 };
  if (/!/.test(t) && /\b(what|wait|whoa|oh|impossible|can’t be|look|help|run|watch)\b/i.test(t)) return { surprised: 0.65, happy: 0.1 };
  if (/!/.test(t)) return { happy: 0.65, surprised: 0.2 };
  if (/\?\s*$/.test(t)) return { surprised: 0.3, happy: 0.2 };
  if (/\.\.\./.test(t)) return { relaxed: 0.35, happy: 0.15 };
  return { happy: 0.45 };
}
