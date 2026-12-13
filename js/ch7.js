// Chapter 7: The Midnight Forest.
// Detention with Hilda Brack in the forest at night. The hungry thing has been here too: Brack's lantern loses
// its word and goes dark, a patch of the forest has been drained of colour, the snickerwing moths have forgotten
// how to giggle, and a glimmerfox is caught in a cage of crossed-out letters. Once Wren frees it, the fox shows
// her a memory in silver: Grandma Rosalind, in this very clearing, who was the Keeper of Light before her.
// Bee words in the dialogue are wrapped in <b class="bee"> so they show in their own colour.
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeStory, V3, wait } from './story.js?v=34';
import { forest } from './rooms7.js?v=6';
import { makeLantern } from './rooms1.js?v=27';
import { makeToad, makeInkpup, makeSnickerwing, makeGlimmerfox } from './creatures.js?v=2';
import { makeQuill } from './hall.js';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch7';
const B = w => `<b class="bee">${w}</b>`;   // a bee word, bold and coloured
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 7: <i>The Midnight Forest</i></p>
  <p>A detention in the forest at night, a glimmerfox with silver eyes, and a memory of someone Wren never got to meet.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch6">Back to Chapter 6</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const E = makeEngine($('c'));
$('loading').textContent = 'Lighting the lanterns...';
const R = { forest: forest() };
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], reginald: ['Sir Reginald', '#c8d870'],
  brack: ['Hilda Brack', '#e8c098'], comma: ['Comma', '#b8a8ff'], fox: ['The glimmerfox', '#cfe2ff'], grandma: ['Grandma Rosalind', '#dce8ff'],
  ashgrove: ['Professor Ashgrove', '#f0c890'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, shot, person, clearPeople, walkTo, turnTo, tween, castSpell, practice, ask, cam } = S;
const room = R.forest, P = room.path;
E.bloom.threshold = 0.8;
const exposure = v => { E.renderer.toneMappingExposure = v; };
const FOG = new THREE.FogExp2(0x0a1222, 0.048);
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; wren.rotation.set(0, 0, 0); E.scene.fog = FOG; });

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500, sweep) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(hz, a.currentTime + t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + t0 + dur);
  const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  snuff() { hiss(0, 0.7, 0.1, 2400, 300); tone(300, 0, 0.6, 'sine', 0.04, 120); },
  hoot() { tone(392, 0, 0.35, 'sine', 0.05, 370); tone(392, 0.5, 0.6, 'sine', 0.05, 350); },
  giggle(k = 0) { for (let i = 0; i < 5; i++) tone(1400 + k * 90 + (i % 2) * 220, i * 0.07, 0.07, 'triangle', 0.035); },
  whimper() { tone(780, 0, 0.5, 'sine', 0.04, 620); tone(820, 0.6, 0.6, 'sine', 0.035, 600); },
  growl() { for (let k = 0; k < 6; k++) hiss(k * 0.12, 0.2, 0.06, 220 + Math.random() * 60); tone(90, 0, 0.9, 'sawtooth', 0.025, 80); },
  shatter() { for (let k = 0; k < 10; k++) tone(1800 + Math.random() * 1600, k * 0.03, 0.25, 'triangle', 0.03); hiss(0, 0.6, 0.08, 4000, 1500); },
  pop() { tone(500, 0, 0.12, 'square', 0.04, 900); hiss(0, 0.12, 0.06, 2500); },
  thunk() { tone(140, 0, 0.18, 'square', 0.05, 70); hiss(0, 0.15, 0.06, 500); },
  yip(k = 0) { tone(900 + k * 60, 0, 0.12, 'triangle', 0.05, 1400 + k * 60); },
  shimmer() { for (let k = 0; k < 12; k++) tone(1200 + k * 140, k * 0.06, 1.2, 'sine', 0.02); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- little helpers
const INK_OF = { theo: 'starlight', mibs: 'starlight', ada: 'starlight' };
async function kid(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry, false, null, INK_OF[id] ? { ink: INK_OF[id] } : {}); CAST[id] = { p }; return p; }
async function grown(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry); CAST[id] = { p }; return p; }
function standWren([x, y, z, ry]) { wren.position.set(x, y, z); wren.rotation.y = ry; wren.userData.A.sit = 0; }
function hold(p, bone, obj, off) { const ry = p.rotation.y; p.rotation.y = 0; p.updateMatrixWorld(true); p.userData.attach(bone, obj, off); p.rotation.y = ry; return obj; }
function toadOn(theo) { const t = makeToad(); t.scale.setScalar(0.9); hold(theo, 'head', t, V3(0, 0.24, 0)); S.tickers.add(t.tick); S.people.push(t); CAST.reginald = { p: t }; return t; }
function thing(obj, name) { room.g.add(obj); S.people.push(obj); if (obj.tick) S.tickers.add(obj.tick); if (name) CAST[name] = { p: obj }; return obj; }
const face = (p, x, z) => Math.atan2(x - p.position.x, z - p.position.z);          // the ry that turns p toward (x, z)
const glowTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(220,230,255,0.5)');
function puff(pos, col = '#c8d8ff', n = 10, size = 0.35) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); E.scene.add(s);
    const v = V3((Math.random() - 0.5) * 1.2, Math.random() * 0.9, (Math.random() - 0.5) * 1.2);
    tween(0.9 + Math.random() * 0.4, (k2, raw) => { s.position.addScaledVector(v, 0.016); const sc = size * (0.4 + raw * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - raw; }).then(() => { E.scene.remove(s); s.material.dispose(); });
  }
}
// a glowing crossed-out letter or word (what the hungry thing leaves behind)
function wordSprite(text, col = '#ff7a6a', size = 0.3) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.font = '700 64px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = col; x.shadowBlur = 18; x.fillStyle = '#fff2e8'; x.fillText(text, 256, 66);
  x.strokeStyle = col; x.lineWidth = 6; const w = Math.min(480, x.measureText(text).width + 20); x.beginPath(); x.moveTo(256 - w / 2, 70); x.lineTo(256 + w / 2, 62); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size * 4, size, 1); return s;
}
// Comma the inkpup trots along behind Wren
let comma = null;
const follow = dt => { if (!comma || !comma.visible || comma.userData.stay) return;
  const back = V3(wren.position.x - Math.sin(wren.rotation.y) * 0.55 + Math.cos(wren.rotation.y) * 0.3, 0.05, wren.position.z - Math.cos(wren.rotation.y) * 0.55 - Math.sin(wren.rotation.y) * 0.3);
  const d = back.clone().sub(comma.position); d.y = 0; const L = d.length();
  if (L > 0.12) { d.normalize(); comma.position.addScaledVector(d, Math.min(L, (L > 1.2 ? 2.6 : 1.4) * dt)); comma.rotation.y = Math.atan2(d.x, d.z); comma.userData.S.mode = 'walk'; } else comma.userData.S.mode = 'idle'; };
S.extra.add(follow);
function makeComma() { comma = makeInkpup('#1c1430'); comma.scale.setScalar(0.85); const st = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(0, 0.36, 0.2); st.rotation.x = -0.6; comma.add(st);
  comma.position.set(wren.position.x + 0.4, 0.05, wren.position.z + 0.3); thing(comma, 'comma'); comma.userData.stay = false; return comma; }
// Brack's lantern hangs from her right hand
let lantern = null;
function lanternFor(brack) { const L = makeLantern('#ffcf7a', false); hold(brack, 'rightHand', L, V3(0, -0.3, 0.06)); S.tickers.add(L.tick);
  const pool = new THREE.PointLight('#ffc878', 0, 11, 1.4); pool.position.set(0.2, 1.3, 1.3); brack.add(pool);   // the light falls a step ahead of her, not on her coat
  lantern = { g: L, k: 1, set(k) { this.k = k; L.userData.set(k * 0.7); pool.intensity = k * 3.2; } }; lantern.set(1); return lantern; }
// wisps: little floating lights that Wren's spell sets along the path
let wisps = null;
function makeWisps(t0 = 0.56, t1 = 0.76, n = 12) {
  const g = new THREE.Group(), list = [];
  for (let i = 0; i < n; i++) { const p = P.getPointAt(t0 + (t1 - t0) * i / (n - 1)); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: i % 2 ? '#bfe0ff' : '#ffe8b0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    s.position.set(p.x + Math.sin(i * 2.1) * 0.9, 1.6 + Math.sin(i * 1.3) * 0.3, p.z); s.userData.base = s.position.clone(); s.userData.ph = i; s.scale.setScalar(0.26); g.add(s); list.push(s); }
  const lights = [0.2, 0.55, 0.9].map(f => { const L = new THREE.PointLight('#d8e4ff', 0, 7, 1.6); const s = list[Math.round(f * (n - 1))]; L.position.copy(s.position); g.add(L); return L; });
  g.tick = (dt, t) => list.forEach(s => { s.position.y = s.userData.base.y + Math.sin(t * 1.4 + s.userData.ph) * 0.18; s.position.x = s.userData.base.x + Math.sin(t * 0.6 + s.userData.ph * 2) * 0.15; });
  g.show = (k, dur = 1.2) => { list.forEach((s, i) => setTimeout(() => tween(dur, q => { s.material.opacity = q * k * 0.8; }), i * 90)); lights.forEach(L => tween(dur * 2, q => { L.intensity = q * 1.1 * k; })); };
  g.on = () => { list.forEach(s => s.material.opacity = 0.8); lights.forEach(L => L.intensity = 1.1); };
  thing(g); wisps = g; return g;
}
// the snickerwings in the grey patch: grey and still until a word wakes them
function sleepyMoths() {
  const out = [], seats = [[-3.6, 0.25, 3.8], [-1.6, 0.9, 2.4], [-4.2, 0.6, 1.6], [-2.4, 0.2, 0.8], [-0.9, 0.35, 3.6], [-3.0, 1.2, 2.2], [-1.8, 0.2, 4.6]];
  for (const [x, y, z] of seats) { const m = makeSnickerwing(); m.scale.setScalar(2.2); m.position.set(x, y, z); m.rotation.y = Math.random() * 6; m.userData.S.mode = 'idle'; m.userData.seat = V3(x, y, z);
    const mats = []; m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); mats.push({ m: o.material, c: o.material.color.clone(), e: o.material.emissiveIntensity || 0 }); } });
    m.userData.dim = k => mats.forEach(({ m: mm, c, e }) => { mm.color.copy(c).lerp(new THREE.Color('#6a6a70'), k); mm.emissiveIntensity = e * (1 - k); });
    m.userData.dim(1); m.userData.asleep = true; const tk = m.tick; m.tick = (dt, t) => { if (!m.userData.asleep) tk(dt, t); };
    thing(m); out.push(m); }
  return out;
}
// the scattered crossed-out letters in the grey patch
function ashLetters() { const g = new THREE.Group(), L = 'LEAFMOSSBARKFERNOWLDEW', list = [];
  for (let i = 0; i < 18; i++) { const s = wordSprite(L[i % L.length], '#ff6a5a', 0.28); const a = i * 2.4, r = 1 + (i % 5) * 1.1; s.position.set(room.GREY.x + Math.cos(a) * r, 0.18, room.GREY.z + Math.sin(a) * r * 0.8); s.material.opacity = 0.85; g.add(s); list.push(s); }
  g.fade = dur => tween(dur, k => list.forEach(s => { s.material.opacity = 0.85 * (1 - k); s.position.y += 0.004; })); thing(g); return g; }
// the cage of crossed-out letters round the glimmerfox
function letterCage(at) { const g = new THREE.Group(); g.position.copy(at); const rings = [], items = [];
  for (let r = 0; r < 3; r++) { const ring = new THREE.Group(); ring.position.y = 0.25 + r * 0.35; ring.rotation.set((r - 1) * 0.35, 0, (r - 1) * -0.25); g.add(ring); rings.push(ring);
    const tor = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 6, 48), new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.8 })); tor.rotation.x = Math.PI / 2; ring.add(tor);
    for (let k = 0; k < 7; k++) { const s = wordSprite('XKQZRTVW'[(k + r * 3) % 8], '#ff5a4a', 0.2); const a = k / 7 * Math.PI * 2; s.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62); ring.add(s); items.push(s); } }
  g.tick = (dt, t) => rings.forEach((rg, i) => { rg.rotation.y = t * (0.7 + i * 0.25) * (i % 2 ? -1 : 1); });
  g.burst = async () => { FX.shatter(); items.forEach(s => { const w = new THREE.Vector3(); s.getWorldPosition(w); s.removeFromParent(); s.position.copy(w); E.scene.add(s); const v = w.clone().sub(at).setY(0.6).normalize().multiplyScalar(2.4);
      tween(1.2, (k, raw) => { s.position.addScaledVector(v, 0.016); s.material.opacity = 1 - raw; }).then(() => E.scene.remove(s)); });
    rings.forEach(rg => rg.children[0].visible = false); };
  thing(g); return g; }
// a memory: the canvas goes silver and soft at the edges
const vig = document.createElement('div'); vig.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 1.6s;z-index:3;background:radial-gradient(ellipse at center, rgba(200,220,255,0) 45%, rgba(205,222,255,0.55) 85%, rgba(230,240,255,0.85) 100%)';
document.body.appendChild(vig);
function memory(on) { const c = $('c'); c.style.transition = 'filter 1.6s'; c.style.filter = on ? 'grayscale(0.7) sepia(0.15) hue-rotate(185deg) brightness(1.12) contrast(1.0)' : ''; vig.style.opacity = on ? 1 : 0;
  tween(1.6, k => { const q = on ? k : 1 - k; FOG.color.set('#0a1222').lerp(new THREE.Color('#6a7a98'), q); FOG.density = 0.048 - q * 0.02; }); }
// Grandma Rosalind, as a memory: pale silver, a little see-through
function silvery(p, op = 0.86) { // clothes first, then hair, then skin: otherwise the bare body model shows through her clothes while she fades
  const layer = n => /Tops|Onepiece|Accessory/.test(n) ? 2 : /Bottoms|Shoes/.test(n) ? 3 : /Hair/i.test(n) ? 3 : /Body|Face_00_SKIN/.test(n) ? 4 : /Highlight/.test(n) ? 7 : /Iris/.test(n) ? 6 : /EyeWhite/.test(n) ? 5 : 8;
  p.userData.model.traverse(m => { if (!m.isMesh) return; const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach(mt => {
    if (mt.isOutline) { mt.visible = false; return; }
    mt.transparent = true; mt.depthWrite = layer(mt.name) <= 4; mt.opacity = op; if (mt.uniforms?.opacity) mt.uniforms.opacity.value = op; if (mt.color) mt.color.multiply(new THREE.Color('#e4ecff')); if (mt.emissive) mt.emissive.set('#141c2c'); mt.needsUpdate = true; }); m.castShadow = false; m.renderOrder = layer(mats[0].name); }); }
function fadePerson(p, from, to, dur) { const mats = []; p.userData.model.traverse(m => { if (m.isMesh) (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => mats.push(mt)); });
  return tween(dur, k => { const o = from + (to - from) * k; mats.forEach(mt => { mt.opacity = o; if (mt.uniforms?.opacity) mt.uniforms.opacity.value = o; }); }); }

let theo, mibs, ada, brack, fox, cage, moths, letters;
async function setFriends(spots) {
  theo = await kid('theo', spots.theo); toadOn(theo); mibs = await kid('mibs', spots.mibs); ada = await kid('ada', spots.ada);
  brack = await grown('brack', spots.brack); lanternFor(brack);
}

// ================================================================ 1. The edge of the forest
async function sceneEdge() {
  await card('Friday Night', 'The Edge of the Midnight Forest', async () => {
    enter('forest'); clearPeople(); S.quill.visible = true; room.grey.set(1); room.cairn.word('', 0); exposure(1.15);
    standWren([0.4, 0, 18.0, Math.PI]);
    await setFriends({ theo: [-0.55, 0, 18.7, Math.PI - 0.25], mibs: [1.35, 0, 18.5, Math.PI + 0.35], ada: [-0.1, 0, 19.4, Math.PI], brack: [1.0, 0, 15.6, 0.15] });
    makeComma(); shot('gate', true); music.cue('forest');
  });
  FX.hoot();
  await talk([
    [null, 'At ten o’clock on Friday night, four first-years and one inkpup stood at the edge of the Midnight Forest, trying very hard not to look scared.', { shot: 'gate' }],
    ['brack', 'Evening, my loves! Lovely night for it. Not a cloud in the sky.', { shot: [[0.5, 1.7, 18.4], [1.0, 2.0, 15.6]] }],
    ['theo', 'Lovely night for WHAT, exactly?', { shot: [[0.2, 1.4, 16.9], [-0.55, 1.2, 18.7]] }],
    ['brack', 'Counting. Something’s got the whole ' + B('weald') + ' in a muddle. The owls have stopped hooting. The foxes have gone quiet. And this morning I found a patch of trees that had lost every bit of their colour.', { shot: [[0.5, 1.7, 18.4], [1.0, 2.0, 15.6]] }],
    ['brack', 'Creatures out here get ' + B('restive') + ' when something’s wrong. So tonight we walk the path, and we count who’s missing.'],
    ['ada', 'Glimmerfoxes are ' + B('crepuscular') + '. That means they come out at dusk and dawn. So if they’re hiding at night, something has really frightened them.', { shot: [[0.9, 1.45, 17.4], [-0.1, 1.2, 19.4]] }],
    ['mibs', 'GLIMMERFOXES? Out here? Can I hold one? Do they bite? I don’t mind if they bite.', { shot: [[-0.1, 1.45, 17.2], [1.35, 1.25, 18.5]] }],
    ['brack', 'Nobody holds anybody. Stay on the path, stay close to my lantern, and if I say run, you run. Right then. In we go.', { shot: [[0.5, 1.7, 18.4], [1.0, 2.0, 15.6]] }],
  ]);
  // through the gate and along the path
  shot('forestIn', false, 0.7);
  walkTo(brack, 0.4, 13.0, 1.1).then(() => walkTo(brack, -0.6, 9.6, 1.1)).then(() => turnTo(brack, face(brack, 0.4, 13), 0.5));
  await wait(0.7); walkTo(theo, -0.4, 13.6, 1.1).then(() => walkTo(theo, -1.1, 11.4, 1.1)); walkTo(mibs, 0.9, 13.4, 1.1).then(() => walkTo(mibs, 0.5, 11.2, 1.1)); walkTo(ada, 0.3, 14.2, 1.1).then(() => walkTo(ada, -0.3, 12.0, 1.1));
  await walkTo(wren, 0.5, 13.4, 1.15); await walkTo(wren, -0.2, 11.0, 1.15);
  [theo, mibs, ada, wren].forEach(p => turnTo(p, face(p, -0.6, 9.6), 0.5)); await wait(0.6);
  await talk([
    [null, 'The trees closed in over their heads. Brack’s lantern made a warm little room of light, and outside it, the forest was very, very dark.', { shot: [[0.9, 2.7, 13.2], [-0.6, 1.3, 9.6]] }],
    ['mibs', 'Something just moved over there. I heard it. Did you hear it?', { shot: [[-1.8, 1.5, 12.4], [0.5, 1.3, 11.2]] }],
    ['theo', 'I didn’t hear anything, and I would like to keep it that way.'],
  ]);
  // the lantern loses its word
  const lp = new THREE.Vector3(); lantern.g.getWorldPosition(lp);
  const lw = wordSprite('LANTERN', '#ff5a4a', 0.3); lw.material.opacity = 0; lp.z += 0.7; lp.x += 0.3; lw.position.copy(lp); lw.material.depthTest = false; lw.renderOrder = 5; thing(lw);
  shot([[0.3, 1.7, 12.6], [lp.x, 1.6, lp.z]], false, 1.4);
  await tween(0.8, k => { lw.material.opacity = k; lw.position.y = lp.y + k * 0.5; }); FX.snuff();
  await tween(1.6, k => { lantern.set(1 - k); exposure(1.15 - k * 0.35); lw.position.y = lp.y + 0.5 + k * 0.7; });
  await talk([
    [null, 'A word floated up out of the lantern, with a red line struck right through it. And the light went out.', { shot: [[0.3, 1.7, 12.6], [lp.x, 1.6, lp.z]] }],
    ['brack', 'Well, now. That’s never happened before.', { shot: [[-0.2, 1.8, 11.4], [-0.6, 2.0, 9.6]], do: () => tween(1.2, k => { lw.material.opacity = 1 - k; lw.position.y += 0.01; }).then(() => lw.removeFromParent()) }],
    ['ada', 'It’s the same thing. The thing that took the staircase and Professor Quibble’s name. It’s out here, too.', { shot: [[-1.4, 1.4, 10.8], [-0.3, 1.25, 12.0]] }],
    ['brack', 'Then let’s not stand about in the dark for it. Wren, love. Give us some light, would you?', { shot: [[-0.2, 1.8, 11.4], [-0.6, 2.0, 9.6]] }],
  ]);
  // the spell: floating lights all the way down the path
  makeWisps();
  await castSpell(5, 'Light the way!', {
    shot: [[0.6, 2.0, 13.2], [-1.6, 1.4, 5.0]],
    onCast: (n, T, ok) => { if (!ok) return; FX.chime(659); wisps.show(1); tween(2.0, k => { exposure(0.8 + k * 0.22); }); },
    weak: m => `A ${m}-word spell makes a little glow, but the dark swallows it. Try for <b>5</b> in a row!`,
  });
  await wait(1.2);
  await talk([
    [null, 'One by one, little lights opened in the air like flowers, and drifted off down the path to show the way.', { shot: [[0.2, 1.7, 12.4], [-2.0, 1.5, 4.0]] }],
    ['brack', 'Now THAT is a light worth following. Good girl. Come on, then.', { shot: [[-0.2, 1.8, 11.4], [-0.6, 2.0, 9.6]] }],
  ]);
  save(1);
}

// ================================================================ 2. Where the colours went
async function sceneGrey() {
  await card('Deeper In', 'Where the Colours Went', async () => {
    enter('forest'); clearPeople(); S.quill.visible = true; room.grey.set(1); room.cairn.word('', 0); exposure(1.12);
    standWren([-1.2, 0, 7.6, Math.PI + 0.3]);
    await setFriends({ theo: [-0.3, 0, 8.4, Math.PI + 0.2], mibs: [-2.1, 0, 8.3, Math.PI + 0.4], ada: [-0.6, 0, 9.2, Math.PI + 0.2], brack: [-1.6, 0, 9.6, Math.PI + 0.35] });
    lantern.set(0); makeComma(); makeWisps(); wisps.on(); moths = sleepyMoths(); letters = ashLetters();
    shot('grey', true); music.cue('mystery');
  });
  await talk([
    [null, 'The lights led them round a bend, and then everybody stopped.', { shot: 'grey' }],
    [null, 'The trees ahead had no colour left in them at all. The bark was grey. The leaves were grey. Even the moss was grey, like a drawing someone had forgotten to paint.', { shot: 'greyHigh' }],
    ['mibs', 'Oh no. Oh, look. They’re snickerwings!', { shot: [[-0.8, 1.45, 6.4], [-2.1, 1.25, 8.3]] }],
    [null, 'Little grey moths sat on the rocks and branches. They didn’t flutter. They didn’t giggle. They just sat there.', { shot: [[-0.4, 1.2, 5.4], [-2.6, 0.5, 2.4]] }],
    ['brack', 'Snickerwings giggle at everything. Leaves, owls, their own shadows. I’ve never seen one this quiet in my life.', { shot: [[-0.6, 1.6, 7.0], [-1.6, 2.0, 9.6]] }],
    ['brack', 'Something has been nibbling at their names. A creature that loses its name forgets how to be itself, poor things.'],
    ['theo', 'They look so sad. And so... bored.', { shot: [[-0.2, 1.4, 6.9], [-0.3, 1.2, 8.4]] }],
  ]);
  // Theo's homophone strikes again: a wooden board
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.22), new THREE.MeshStandardMaterial({ color: '#8a6a44', roughness: 0.9 })); board.castShadow = true;
  board.position.set(theo.position.x, 0.7, theo.position.z - 0.28); board.rotation.y = 0.2; board.scale.setScalar(0.01); thing(board); FX.pop(); puff(board.position, '#ffe8b0', 8, 0.3);
  await tween(0.35, k => board.scale.setScalar(0.01 + k));
  await talk([
    [null, 'There was a pop, and a plank of wood fell into Theo’s arms.', { shot: [[-0.2, 1.4, 6.9], [-0.3, 1.1, 8.3]] }],
    ['ada', 'Bored. B-O-R-E-D. Not B-O-A-R-D.', { shot: [[-1.4, 1.4, 7.9], [-0.6, 1.25, 9.2]] }],
    ['theo', 'I wasn’t casting anything! I was just TALKING!', { shot: [[-0.2, 1.4, 6.9], [-0.3, 1.2, 8.4]], do: () => { tween(0.45, k => { board.position.y = 0.7 - k * 0.66; board.rotation.z = k * 0.25; }).then(() => FX.thunk()); } }],
    ['wren', 'Words woke them up once. Maybe words can wake them up again.', { shot: [[-1.6, 1.4, 6.4], [-1.2, 1.25, 7.6]] }],
    ['mibs', 'Do it, Wren. Wake them up. Every one of them.', { shot: [[-0.8, 1.45, 6.4], [-2.1, 1.25, 8.3]] }],
  ]);
  // each word wakes a moth: it gets its colours back, shakes with giggles and flutters up; the grey drains away
  let woke = 0;
  const wake = m => { m.userData.asleep = false; m.userData.S.mode = 'fly'; m.userData.S.giggle = 1.2; FX.giggle(woke); puff(m.position, '#e8c8ff', 8, 0.25);
    tween(1.0, k => m.userData.dim(1 - k)); const s = m.userData.seat, ph = Math.random() * 6;
    const fly = (dt, t) => { m.position.set(s.x + Math.sin(t * 0.9 + ph) * 0.8, 1.2 + Math.sin(t * 1.7 + ph) * 0.35, s.z + Math.cos(t * 0.8 + ph) * 0.8); m.rotation.y = t * 0.9 + ph + Math.PI / 2; if (Math.random() < 0.004) { m.userData.S.giggle = 0.8; } };
    tween(1.2, k => { m.position.y = s.y + k * (1.2 - s.y); }).then(() => S.extra.add(fly)); };
  await practice(5, 'Wake the snickerwings', { onCorrect: () => { const m = moths[woke]; if (m) wake(m); woke++; room.grey.set(Math.max(0, 1 - woke / 5)); if (woke === 5) { moths.slice(5).forEach(wake); letters.fade(2.0); } } }, [[-1.2, 1.9, 8.8], [-2.6, 0.5, 2.6]]);
  await wait(1.4); FX.giggle(3); setTimeout(() => FX.giggle(6), 300);
  await talk([
    [null, 'The colour came flooding back into the trees, green and gold and deep brown, as if someone had finally finished painting them.', { shot: 'greyHigh' }],
    [null, 'And the snickerwings giggled and giggled, spinning up into the dark on ' + B('iridescent') + ' wings.', { shot: [[-0.4, 1.3, 5.6], [-2.4, 1.8, 2.4]] }],
    ['mibs', 'Listen to them! That’s the best noise in the whole world!', { shot: [[-0.8, 1.45, 6.4], [-2.1, 1.25, 8.3]], face: ['mibs', { happy: 1 }] }],
  ]);
  CAST.mibs.p.userData.A.face = null;
  // a whimper, further down the path: a glimmerfox in a cage of crossed-out letters
  FX.whimper();
  const foxAt = P.getPoint(0.8); fox = makeGlimmerfox(); fox.scale.setScalar(1.7); fox.position.set(foxAt.x, 0, foxAt.z); fox.rotation.y = 0.4; thing(fox, 'fox');
  cage = letterCage(V3(foxAt.x, 0, foxAt.z));
  await talk([
    [null, 'Then, from further down the path, came a tiny, frightened whimper.', { shot: [[-1.4, 1.5, 6.6], [-1.2, 0.8, -2.0]] }],
  ]);
  shot([[-2.4, 1.8, 3.0], [foxAt.x, 0.6, foxAt.z]], false, 0.8);
  walkTo(brack, -2.4, 0.8, 1.2); walkTo(theo, -1.2, 0.6, 1.2); walkTo(mibs, -3.3, 0.2, 1.3); walkTo(ada, -1.8, 1.6, 1.2);
  await walkTo(wren, -2.0, -0.4, 1.25);
  [theo, mibs, ada, wren, brack].forEach(p => turnTo(p, face(p, foxAt.x, foxAt.z), 0.5)); FX.whimper(); await wait(0.6);
  await talk([
    [null, 'A glimmerfox crouched in the middle of the path. It was made of starlight, and it was shaking. Around it spun rings and rings of crossed-out letters, like the bars of a cage.', { shot: [[-0.6, 1.1, -2.6], [foxAt.x, 0.5, foxAt.z]] }],
    ['mibs', 'Let it GO! Who would DO that?', { shot: [[-2.6, 1.45, -1.0], [-3.3, 1.25, 0.2]] }],
    ['brack', 'That’s no trap I’ve ever seen. And I’ve seen a lot of traps. Wren, love, I think this one needs you. Make it a big one.', { shot: [[-1.8, 1.9, -0.6], [-2.4, 2.0, 0.8]] }],
  ]);
  await castSpell(6, 'Break the cage of crossed-out letters!', {
    shot: [[foxAt.x + 0.5, 2.3, foxAt.z + 4.2], [foxAt.x, 0.2, foxAt.z]],
    onCast: (n, T, ok) => { if (ok) cage.burst(); },
    weak: m => `The letters wobble, but they hold. Try for <b>6</b> in a row!`,
  });
  await wait(1.0); FX.yip(6);
  await talk([
    [null, 'The cage burst apart in a shower of red sparks. The glimmerfox shook itself, looked straight at Wren with its big silver eyes, and then ' + B('lolloped') + ' away down the path.', { shot: [[-0.6, 1.1, -2.6], [foxAt.x, 0.5, foxAt.z]], do: () => { const to = room.CLEAR; fox.userData.S.mode = 'idle'; turnTo(fox, face(fox, wren.position.x, wren.position.z), 0.5); setTimeout(() => { fox.userData.S.mode = 'walk'; turnTo(fox, face(fox, to.x, to.z - 0.6), 0.3); walkTo(fox, to.x, to.z - 0.6, 2.2).then(() => { fox.userData.S.mode = 'idle'; }); }, 2200); } }],
    ['wren', 'It wants us to follow it.', { shot: [[-2.6, 1.4, -1.6], [-2.0, 1.25, -0.4]] }],
    ['theo', 'Of course it does. Of course it wants us to go deeper into the dark scary forest.', { shot: [[-0.6, 1.4, -0.6], [-1.2, 1.2, 0.6]] }],
  ]);
  save(2);
}

// ================================================================ 3. A memory in silver
async function sceneMemory() {
  const C = room.CLEAR;
  await card('The Clearing', 'A Memory in Silver', async () => {
    enter('forest'); clearPeople(); S.quill.visible = true; room.grey.set(0); room.cairn.word('', 0); exposure(1.12);
    standWren([0.4, 0, -8.6, Math.PI]);
    await setFriends({ theo: [-0.7, 0, -7.9, Math.PI - 0.1], mibs: [1.5, 0, -8.0, Math.PI + 0.2], ada: [-0.2, 0, -7.2, Math.PI], brack: [0.9, 0, -6.8, Math.PI] });
    lantern.set(0); makeComma();
    fox = makeGlimmerfox(); fox.scale.setScalar(1.7); fox.position.set(C.x, 0, C.z - 0.6); fox.rotation.y = 0; thing(fox, 'fox');
    shot('clearing', true); music.cue('forest');
  });
  await talk([
    [null, 'The path ended in a clearing. A ring of old stones stood around it, and in the middle was a ' + B('cairn') + ', a little hill of rocks piled up by hand, a very long time ago.', { shot: 'clearing' }],
    [null, 'The glimmerfox sat in front of it, waiting.', { shot: [[0.6, 1.0, -9.8], [C.x, 0.5, C.z - 0.6]] }],
  ]);
  walkTo(wren, C.x - 0.1, C.z + 1.3, 0.9).then(() => turnTo(wren, face(wren, C.x, C.z - 0.6), 0.4));
  comma.userData.stay = true;
  await talk([
    ['brack', 'Careful, love. Slowly does it.', { shot: [[1.8, 1.8, -8.2], [0.9, 2.0, -6.8]] }],
  ]);
  await wait(0.6);
  // the fox sniffs Grandma's quill, and its eyes go silver
  turnTo(fox, face(fox, wren.position.x, wren.position.z), 0.4); fox.userData.S.mode = 'walk'; await walkTo(fox, C.x - 0.1, C.z + 0.3, 0.6); fox.userData.S.mode = 'idle'; FX.shimmer();
  await talk([
    [null, 'The glimmerfox stretched out its nose and sniffed at the quill in Wren’s hand. Grandma Rosalind’s quill.', { shot: [[C.x + 2.3, 1.2, C.z + 2.8], [C.x - 0.1, 0.7, C.z + 1.0]] }],
    [null, 'Then its eyes began to shine. Brighter, and brighter, and brighter, until they were two little silver moons.'],
  ]);
  // --- the memory
  memory(true); music.cue('memory', { fade: 2 }); FX.shimmer();
  const others = [theo, mibs, ada, brack, comma, CAST.reginald.p]; others.forEach(p => p.visible = false);
  shot([[C.x - 1.4, 1.5, C.z + 3.2], [C.x, 1.2, C.z - 0.4]], false, 0.6);
  const gm = await grown('grandma', [C.x + 0.9, 0, C.z - 0.4, 0]); silvery(gm, 0); gm.rotation.y = face(gm, fox.position.x, fox.position.z);
  const gq = makeQuill(0.13); gq.quaternion.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); hold(gm, 'rightHand', gq, V3(0.02, -0.03, 0.03));
  await fadePerson(gm, 0, 0.86, 1.6);
  await talk([
    [null, 'The forest went silver and soft, like an old photograph. And somebody was standing in the clearing who had not been there before.', { shot: [[C.x + 2.6, 1.4, C.z + 2.4], [C.x + 0.5, 1.1, C.z - 0.4]] }],
    ['wren', 'Grandma?', { shot: [[C.x + 1.0, 1.4, C.z + 0.4], [C.x - 0.1, 1.25, C.z + 1.3]] }],
    ['grandma', 'There you are, little fox. Hold on to this for me, will you? Hold it tight, for as long as it takes.', { shot: [[C.x + 0.15, 1.36, C.z + 0.8], [C.x + 0.9, 1.38, C.z - 0.4]] }],
    ['grandma', 'And hello to you, too. If this little fox is showing you my memory, then you must be holding my quill.', { do: () => turnTo(gm, face(gm, wren.position.x, wren.position.z), 0.8) }],
    ['wren', 'It’s me. Grandma, it’s me, it’s Wren!', { shot: [[C.x + 1.0, 1.4, C.z + 0.4], [C.x - 0.1, 1.25, C.z + 1.3]] }],
    ['grandma', 'I can’t hear you, my darling. A memory can only talk, not listen. But I think I know who you are. I hope you’re not too cross with me for keeping secrets.', { shot: [[C.x + 0.15, 1.36, C.z + 0.8], [C.x + 0.9, 1.38, C.z - 0.4]] }],
    ['grandma', 'There is a door in Quillmoor that has gone silent. Behind it sleeps a word. One of the Eight First Words. The word is Light.'],
    ['grandma', 'Something hungry wants it. Something that eats words, and everything they name. I stopped it once, a long time ago. I sealed the door, and I hoped that would be the end of it.'],
    ['grandma', 'But a seal is only a long pause. If you’re here, then the door has woken up, and it has chosen you. You are the Keeper of Light now, just like I was.'],
    ['grandma', 'The hungry thing can’t take a word that somebody keeps. So keep it. And don’t you dare do it alone. A Keeper’s light shines brightest with her ' + B('kindred') + ' around her.'],
    ['grandma', 'Every Keeper writes one word on this cairn. Mine is there already. Spell yours for me, love.', { do: () => { turnTo(gm, face(gm, C.x, C.z - 2.4) + 0.4, 0.8); tween(1.2, k => room.cairn.word('', k * 0.55)); } }],
  ]);
  await ask('keeper', 'Spell your word for the cairn', tries => tries < 2 ? 'It’s what Grandma called you. It ends with <b>-er</b>, like <b>reader</b> and <b>speller</b>.' : 'It’s spelled <b>keeper</b>: k-e-e-p-e-r.', [[C.x - 0.6, 1.3, C.z + 0.6], [C.x, 0.5, C.z - 1.7]]);
  FX.chime(988); room.cairn.word('KEEPER', 0.55); await tween(1.4, k => room.cairn.word('KEEPER', 0.55 + k * 0.45)); puff(V3(C.x, 0.6, C.z - 1.5), '#cfe4ff', 18, 0.5);
  await talk([
    [null, 'Silver letters shone out of the stone, right underneath two older words that had nearly worn away: Rosalind. Light.', { shot: [[C.x - 0.6, 1.3, C.z + 0.6], [C.x, 0.5, C.z - 1.7]] }],
    ['grandma', 'That’s my girl.', { shot: [[C.x + 0.15, 1.36, C.z + 0.8], [C.x + 0.9, 1.38, C.z - 0.4]], face: ['grandma', { happy: 1 }], do: () => turnTo(gm, face(gm, wren.position.x, wren.position.z), 0.8) }],
  ]);
  await fadePerson(gm, 0.86, 0, 2.2); gm.visible = false;
  memory(false); music.cue('forest', { fade: 3 }); others.forEach(p => p.visible = true); comma.userData.stay = false;
  await wait(1.0);
  await talk([
    [null, 'The silver drained away like water, and the forest came back: dark and green and full of giggling moths.', { shot: 'clearing' }],
    ['ada', 'Wren? You stood perfectly still for a whole minute. Your eyes were silver.', { shot: [[1.4, 1.45, -9.6], [-0.2, 1.25, -7.2]] }],
    ['wren', 'It was my grandma. She was right here. She said she was a Keeper. And now... now I am.', { shot: [[0.2, 1.4, -11.6], [C.x - 0.1, 1.3, C.z + 1.3]], do: () => turnTo(wren, face(wren, 0.4, -7.6), 0.5) }],
    ['brack', 'Rosalind Ashby. Well, I never. I was a first-year the year that door was sealed. A girl from Starlight did it, all by herself, and the whole school said she’d saved us.', { shot: [[0.6, 1.8, -9.0], [0.9, 2.0, -6.8]] }],
    ['brack', 'I never knew where she went after. Fancy that. You’ve got her eyes, love. I should have seen it.'],
    ['mibs', 'Your grandma was a LEGEND.', { shot: [[0.2, 1.45, -9.4], [1.5, 1.25, -8.0]] }],
    ['theo', 'So you’re a legend too? I’ve been sitting next to a legend at breakfast? I spilled porridge on a legend?', { shot: [[0.4, 1.4, -9.2], [-0.7, 1.2, -7.9]] }],
  ]);
  // Professor Ashgrove arrives, all smiles. The fox doesn't like him one bit.
  const ash = await grown('ashgrove', [-0.4, 0, -3.6, Math.PI]);
  walkTo(ash, -0.2, -6.2, 1.1);
  await talk([
    ['ashgrove', 'There you all are! Professor Nightingale sent me to bring you back. And what a ' + B('halcyon') + ' night for a walk.', { shot: [[-1.5, 1.65, -8.8], [-0.2, 1.6, -6.2]] }],
  ]);
  FX.growl(); fox.userData.S.mode = 'idle';
  const fz = fox.position.clone();
  await talk([
    [null, 'The glimmerfox’s fur stood up on end. It growled, low and fierce, right at Professor Ashgrove. Then it vanished in a puff of starlight.', { shot: [[C.x - 1.6, 1.0, C.z + 2.6], [C.x - 0.1, 0.5, C.z + 0.3]], do: () => setTimeout(() => { puff(fz.clone().setY(0.4), '#cfe2ff', 20, 0.4); FX.shimmer(); fox.visible = false; }, 1800) }],
    [null, 'Comma pressed herself against Wren’s ankles and would not come out.', { shot: [[1.6, 0.8, -10.0], [comma.position.x, 0.3, comma.position.z]] }],
    ['ashgrove', 'Funny little things, glimmerfoxes. Very shy.', { shot: [[-1.5, 1.65, -8.8], [-0.2, 1.6, -6.2]], do: () => turnTo(ash, face(ash, C.x, C.z - 2.4), 0.8) }],
    ['ashgrove', 'Keeper. Now there’s a word you don’t see every day.', { shot: [[-0.8, 1.6, -7.6], [-0.1, 1.65, -6.2]] }],
    [null, 'He looked at the cairn for a long moment. Then he smiled his warm, friendly smile, and clapped his hands.', { do: () => { ash.userData.A.face = { happy: 1 }; setTimeout(() => { ash.userData.A.gesture = 'clap'; }, 1400); setTimeout(() => { ash.userData.A.gesture = null; }, 3000); } }],
    ['ashgrove', 'Come along, then! It isn’t safe out here. Not at night.', { shot: [[-1.5, 1.65, -8.8], [-0.2, 1.6, -6.2]], do: () => { ash.userData.A.gesture = null; ash.userData.A.face = null; turnTo(ash, face(ash, 0.4, -8.6), 0.5); } }],
  ]);
  // they head back; Wren looks over her shoulder
  turnTo(ash, face(ash, -0.6, 0), 0.5); walkTo(ash, -0.6, -1.0, 1.1); walkTo(brack, 0.2, -2.0, 1.1); walkTo(theo, -0.6, -2.6, 1.1); walkTo(mibs, 0.6, -2.8, 1.1); walkTo(ada, 0.0, -3.4, 1.1);
  shot([[1.6, 1.6, -11.2], [-0.2, 1.2, -5.0]], false, 0.8);
  await walkTo(wren, 0.2, -6.4, 1.1); await turnTo(wren, face(wren, C.x, C.z - 2.4), 0.6);
  await talk([
    [null, 'At the edge of the clearing, Wren looked back. Her word was still shining on the old stone, silver and steady.', { shot: [[-0.4, 1.5, -5.4], [C.x, 0.6, C.z - 2.4]] }],
    [null, 'She held Grandma’s quill a little tighter, and she made herself a promise. Whatever was hungry in Quillmoor, it was not going to get her word.'],
  ]);
  await wait(1.2); save(3);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 7</div><h2>Next: Beneath the Silent Door</h2>
    <p>Three trials, one rival who isn’t what she seems, and the hungry thing at last. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch8">Begin Chapter 8</a><a class="btn ghost" href="#hall">Visit the Hall of Echoes</a><button class="btn ghost" id="again">Play Chapter 7 again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('forest'); S.quill.visible = true; room.grey.set(1); standWren([0.4, 0, 18.0, Math.PI]); shot('gate', true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(2, +jump)); // ?scene=0..2 for testing
music.cue('theme');
const RUN = [sceneEdge, sceneGrey, sceneMemory];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 3 ? 'Continue Chapter 7' : 'Begin Chapter 7';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 3 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C7 = { E, R, S, RUN, play };
