// Chapter 2: The Inking.
// The first-years walk into the Hall of Echoes under a ceiling of real stars. Wren spells a constellation into the
// ceiling, then each first-year writes their name with the Founders' Quill and the ink turns their house color.
// Wren's ink turns black, the Hall of Echoes goes silent, and only a Blaze wakes it into Starlight. Then the feast.
import * as THREE from 'three';
import { makeEngine } from './engine.js';
import { buildHall, TABLES } from './hall.js';
import { preloadChars, makePerson, bakePerson, crowd, HAIR } from './chars.js';
import { makeStory, V3, wait, SIT_KID, SIT_ADULT } from './story.js?v=21';
import { makeToad, makeTortoise } from './creatures.js?v=2';
import { SND } from './props.js?v=1';
import { music } from './music.js?v=11';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch2';
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 2: <i>The Inking</i></p>
  <p>In the Hall of Echoes, under a ceiling of real stars, every first-year writes their name with the Founders' Quill, and the ink decides where they belong.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch1">Back to Chapter 1</a> · <a class="hallLink" href="#ch3">Chapter 3: First Classes</a>`;
$('hud').classList.add('hide');

// echoes: words drift up and repeat, softer each time
const css = document.createElement('style');
css.textContent = `#echo { position: fixed; inset: 0; pointer-events: none; z-index: 25; }
  #echo .ew { position: absolute; left: 50%; white-space: nowrap; font-family: 'Cinzel', Georgia, serif; letter-spacing: 0.08em; color: #efe6ff;
    text-shadow: 0 0 14px #8a6ae8, 0 0 3px #000; animation: echoUp 2.6s ease-out forwards; }
  @keyframes echoUp { from { opacity: var(--o); transform: translate(-50%, 0) scale(1); } to { opacity: 0; transform: translate(-50%, -80px) scale(0.75); } }`;
document.head.appendChild(css);
const echoBox = document.createElement('div'); echoBox.id = 'echo'; document.body.appendChild(echoBox);

const E = makeEngine($('c'));
$('loading').textContent = 'Lighting the candles...';
const hall = buildHall(E); const hallBanners = E.banners;
hall.quill.parent.position.y = -0.75;          // the Inking well sits low enough for eight-year-olds to reach
// up close the Founders' Quill and its lamp are far too bright for faces: tone both down
hall.quill.parent.children.forEach(o => { if (o.isPointLight) { o.intensity = 1.6; o.distance = 5; } });
hall.quill.scale.setScalar(0.62);
hall.quill.parent.children.forEach(o => { if (o.isMesh && o.material.isMeshPhysicalMaterial) o.material.depthWrite = false; });   // the glass bowl must not hide the ink colour inside it
hall.front.intensity = 8;                      // the big lamp over the dais bleached faces at the well
hall.quill.traverse(o => { if (o.isMesh && o.material.emissiveIntensity > 0.5) o.material.emissiveIntensity = 0.35; });
const WELL = V3(0, 0.98, -17.5);

// ---------------------------------------------------------------- the seated school: a few dozen distinct students per house, baked and instanced
$('loading').textContent = 'Waking the students...';
await preloadChars();
E.kidMeshes.forEach(m => m.visible = false);
const CROWD = {};
{
  const skins = [['light', null], ['light', '#fff0e6'], ['dark', null], ['dark', '#ffe6d0'], ['light', '#f4dcc4'], ['dark', '#d8c0b0']];
  const hairsF = [['Long', HAIR.black], ['Buns', HAIR.brown], ['Long', HAIR.blond], ['BuzzedFemale', HAIR.dark], ['Long', HAIR.red], ['Buns', HAIR.chestnut]];
  const hairsM = [['SimpleParted', HAIR.brown], ['Buzzed', HAIR.black], ['SimpleParted', HAIR.blond], ['SimpleParted', HAIR.dark], ['Buzzed', HAIR.chestnut], ['SimpleParted', HAIR.red]];
  let vi = 0;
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
    CROWD[ink] = crowd(E.scene, mine);
  }
}

// ---------------------------------------------------------------- the story room: the Hall itself
const SH = {
  open: [[2.6, 3.4, -20.5], [0, 1.4, 2]],
  ceiling: [[0.6, 1.4, -15.5], [0, 16, 3]],
  doors: [[0.8, 2.3, 17.5], [0, 1.0, 2]],
  line: [[1.1, 1.3, -16.2], [0, 1.0, -13.8]],
  lineWide: [[2.2, 2.3, -18.6], [0, 0.9, -13.6]],
  well: [[2.3, 1.5, -16.9], [-0.1, 1.15, -17.1]],
  vale: [[-1.65, 1.5, -16.6], [-0.85, 1.42, -19.0]],
  quibble: [[-0.7, 1.45, -15.0], [-1.7, 1.35, -16.2]],
  wren: [[0.75, 1.15, -17.35], [0, 1.02, -16.5]],
  spell: [[1.9, 1.5, -13.9], [0, 1.15, -17.2]],
  starspell: [[0.9, 1.3, -17.7], [0, 6.0, -6]],
  head: [[0, 2.5, -21.6], [0, 2.1, -26.3]],
  nightingale: [[-1.6, 2.3, -24.0], [-2.2, 2.15, -26.3]],
  ashgrove: [[1.6, 2.3, -24.0], [2.2, 2.15, -26.3]],
  ember: [[-3.2, 2.6, -15.5], [-8, 0.9, -2]],
  tide: [[-0.4, 2.6, -15.5], [-3.2, 0.9, -2]],
  star: [[0.4, 2.6, -15.5], [3.2, 0.9, -2]],
  moss: [[3.2, 2.6, -15.5], [8, 0.9, -2]],
  dark: [[0, 2.6, -9.5], [0, 1.0, -17.5]],
  feast: [[4.55, 1.95, 8.3], [2.2, 0.85, 8.3]],
  ada: [[3.05, 1.3, 6.95], [2.18, 1.05, 6.75]],
  wrenF: [[3.05, 1.3, 7.95], [2.18, 1.05, 7.8]],
  theo: [[3.05, 1.3, 8.95], [2.18, 1.05, 8.85]],
  mibs: [[3.05, 1.3, 10.0], [2.18, 1.05, 9.9]],
  flower: [[3.0, 1.45, 9.7], [3.2, 1.15, 8.9]],
  dessert: [[3.7, 1.9, 11.2], [2.4, 0.85, 7.9]],
  cordelia: [[3.4, 1.7, 10.4], [1.2, 1.15, 7.6]],
  plodCrawl: [[2.5, 1.3, 9.1], [2.75, 0.95, 5.9]],
  plod: [[2.25, 1.2, 8.5], [2.72, 0.95, 7.3]],
  valeFar: [[0, 2.4, -22.4], [0, 2.15, -26.3]],
  hallWide: [[0, 6.5, 24], [0, 3, -10]],
};
const R = { hall: { g: hall.root, shots: SH, spots: {}, tick: (dt, t) => hall.update(dt, t) } };
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], cordelia: ['Cordelia', '#ff8a9a'],
  reginald: ['Sir Reginald', '#c8d870'], quibble: ['Professor Quibble', '#ffd08a'], vale: ['Archmistress Vale', '#d8c8ff'],
  nightingale: ['Professor Nightingale', '#b8b8c8'], ashgrove: ['Professor Ashgrove', '#a8d8a0'], stua: ['A first-year', '#c8d8e8'], stub: ['A first-year', '#c8d8e8'],
  crowd: ['The whole Hall', '#e0d0ff'],
};
const S = await makeStory(E, R, NAMES, { stage: hall });
E.banners = hallBanners;
const { wren, CAST, talk, card, enter, place, shot, person, addThing, clearPeople, walkTo, turnTo, tween, castSpell, ask, practice } = S;
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; });
// a soft fill that rides with the camera so faces stay readable in the candlelight
E.bloom.threshold = 0.92;
const fill = new THREE.PointLight(0xffe6d0, 1.2, 7, 1.5); fill.position.set(0.6, 0.6, 0); E.camera.add(fill);
const headMark = new THREE.Object3D(); headMark.position.set(0, 1.05, 0); wren.add(headMark);
function followWren() { S.cam.follow = headMark; S.cam.followOff.set(0.9, 0.35, -2.4); S.cam.rate = 1.2; }

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500) { const a = ac(), b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length); const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; const g = a.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  cheer(big = 1) { for (let k = 0; k < 18 * big; k++) { hiss(k * 0.06 + Math.random() * 0.15, 0.4, 0.05, 900 + Math.random() * 900); if (k % 3 === 0) tone(500 + Math.random() * 400, k * 0.07, 0.35, 'triangle', 0.015, 700 + Math.random() * 300); } },
  murmur() { for (let k = 0; k < 10; k++) hiss(k * 0.12 + Math.random() * 0.1, 0.6, 0.03, 400 + Math.random() * 300); },
  croak() { tone(140, 0, 0.18, 'sawtooth', 0.06, 90); tone(120, 0.22, 0.22, 'sawtooth', 0.06, 80); },
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  star(n) { tone(660 * Math.pow(1.122, n), 0, 1.6, 'sine', 0.06); tone(1320 * Math.pow(1.122, n), 0.05, 1.0, 'triangle', 0.02); },
  silence() { tone(110, 0, 3.5, 'sine', 0.08, 55); },
  poof() { hiss(0, 0.5, 0.1, 2000); tone(600, 0, 0.3, 'sine', 0.05, 1200); },
};
// the Hall answers: text drifts up and repeats, softer each time (and so does the sound)
let echoesOn = true;
function echo(text, n = 3, top = 22) {
  if (!echoesOn) return;
  for (let i = 0; i < n; i++) setTimeout(() => { const d = document.createElement('div'); d.className = 'ew'; d.textContent = text;
    d.style.top = `${top + i * 6}%`; d.style.fontSize = `${30 - i * 6}px`; d.style.setProperty('--o', String(0.95 - i * 0.28)); echoBox.appendChild(d); setTimeout(() => d.remove(), 2700);
    tone(520 - i * 40, 0, 0.5, 'sine', 0.03 / (i + 1)); }, i * 650);
}
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- glowing text in the air (names written by the Founders' Quill, words flying to the ceiling)
function textSprite(text, o = {}) {
  const font = o.font || 'italic 700 110px Georgia, serif', c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = font; const w = Math.ceil(x.measureText(text).width * 1.08) + 120; c.width = w; c.height = 170;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  const h = o.h || 0.3; sp.scale.set(h * w / 170, h, 1);
  sp.userData.draw = (reveal = 1, col = o.color || '#fff6dc', glow = o.glow || '#b090ff') => {
    x.clearRect(0, 0, w, 170); x.save(); x.beginPath(); x.rect(0, 0, 50 + (w - 60) * reveal, 170); x.clip();
    x.font = font; x.textBaseline = 'middle'; x.shadowColor = glow; x.shadowBlur = 26; x.fillStyle = col; x.fillText(text, 50, 88); x.shadowBlur = 8; x.fillText(text, 50, 88); x.restore(); tex.needsUpdate = true; };
  sp.userData.draw(o.reveal ?? 1); return sp;
}
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(230,215,255,0.9)'); g.addColorStop(0.45, 'rgba(160,120,255,0.25)'); g.addColorStop(1, 'rgba(120,80,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();

// ---------------------------------------------------------------- the first-years' constellation: a quill, one star per word
// a quill seen from the floor: the shaft climbs left to right, the vane bulges above it
const STARS = [V3(-3.6, 14.2, 4.2), V3(-1.8, 15.4, 3.7), V3(0, 16.6, 3.2), V3(1.8, 17.8, 2.7), V3(3.6, 19.0, 2.2), V3(-0.2, 19.0, 2.7)];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 4]];
const starSprites = STARS.map(p => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); s.position.copy(p); s.scale.setScalar(0.01); hall.root.add(s); return s; });
const lineMat = new THREE.MeshBasicMaterial({ color: 0xc8b8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
LINKS.forEach(([a, b]) => { const d = STARS[b].clone().sub(STARS[a]), m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, d.length(), 6), lineMat);
  m.position.copy(STARS[a]).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); hall.root.add(m); });
let starLit = 0;
S.extra.add((dt, t) => { starSprites.forEach((s, i) => { if (i < starLit) { const k = 2.6 + Math.sin(t * 2.3 + i * 1.7) * 0.35; s.scale.setScalar(Math.min(s.scale.x + dt * 2, k)); s.material.opacity = 1; } }); });
function setStars(n, lines = 0) { starLit = n; starSprites.forEach((s, i) => { if (i < n) { s.scale.setScalar(2.6); s.material.opacity = 1; } else { s.scale.setScalar(0.01); s.material.opacity = 0; } }); lineMat.opacity = lines; }
// one spelled word: it leaves the quill tip, sails up into the vault and becomes a star
function wordToStar(n, word) {
  const i = Math.min(n, STARS.length) - 1, from = new THREE.Vector3(); wren.userData.wandTip.getWorldPosition(from);
  const sp = textSprite(word, { h: 0.22, font: '700 96px Georgia, serif' }); sp.position.copy(from); E.scene.add(sp);
  wren.userData.A.cast = 0.9; SND.magic();
  const to = STARS[i], mid = from.clone().lerp(to, 0.5).add(V3(0, 2.5, 2));
  tween(2.2, (k, raw) => { const a = from.clone().lerp(mid, raw), b = mid.clone().lerp(to, raw); sp.position.copy(a.lerp(b, raw)); const h = 0.22 + raw * 1.3; sp.scale.set(sp.scale.x / sp.scale.y * h, h, 1); sp.material.opacity = 1 - Math.max(0, raw - 0.75) * 4; })
    .then(() => { E.scene.remove(sp); sp.material.map.dispose(); starLit = Math.max(starLit, i + 1); FX.star(i); echo(word, 2, 14); });
}

// ---------------------------------------------------------------- the Inking well: color on the ink, a column of light, the name written in the air
const INKC = { ember: '#ff5a3a', tide: '#38d8c8', starlight: '#a888ff', moss: '#78d84a', black: '#050308' };
const TABLE_OF = { ember: 'ember', tide: 'tide', starlight: 'star', moss: 'moss' };
const inkTop = new THREE.Mesh(new THREE.CircleGeometry(0.355, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
inkTop.rotation.x = -Math.PI / 2; inkTop.position.copy(WELL).y += 0.025; inkTop.renderOrder = 5; hall.root.add(inkTop);
const beamTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 7, 24, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
beam.position.copy(WELL).y += 3.5; hall.root.add(beam);
const inkLight = new THREE.PointLight(0xffffff, 0, 9, 1.5); inkLight.position.copy(WELL).y += 0.6; hall.root.add(inkLight);
S.extra.add((dt, t) => { beam.rotation.y += dt * 0.6; });
let nameSp = null;
async function writeName(text) {
  if (nameSp) { hall.root.remove(nameSp); nameSp = null; }
  nameSp = textSprite(text, { h: 0.26 }); nameSp.position.copy(WELL).y += 0.62; hall.root.add(nameSp);
  SND.magic(); await tween(1.4, k => nameSp.userData.draw(k));
}
function clearName() { const sp = nameSp; nameSp = null; if (!sp) return; tween(0.8, k => sp.material.opacity = 1 - k).then(() => hall.root.remove(sp)); }
async function inkTo(ink, big = 1) {
  const col = new THREE.Color(INKC[ink]);
  inkTop.material.color.copy(col); beam.material.color.copy(col); inkLight.color.copy(col);
  if (nameSp) nameSp.userData.draw(1, '#ffffff', INKC[ink]);
  FX.chime(ink === 'starlight' ? 880 : 660);
  await tween(0.8, k => { inkTop.material.opacity = 0.95 * k; beam.material.opacity = 0.6 * k * big; inkLight.intensity = 3.5 * k * big; });
  hall.flare.col.copy(col); hall.flare.amt = 0.6 * big; hall.flare.rise = 0.6 * big;
  cheer(ink, big);
}
async function inkClear() { await tween(1.0, k => { inkTop.material.opacity = 0.95 * (1 - k); beam.material.opacity *= 0.9; inkLight.intensity *= 0.9; }); beam.material.opacity = 0; inkLight.intensity = 0; hall.flare.amt = 0; clearName(); }
// a table cheers: its students bounce, its banners leap
function cheer(ink, big = 1) {
  const ms = CROWD[TABLE_OF[ink]] || []; FX.cheer(big);
  tween(2.2 * big, (k, raw) => { const y = Math.abs(Math.sin(raw * Math.PI * 4 * big)) * 0.09 * (1 - raw); ms.forEach(m => m.position.y = y); }).then(() => ms.forEach(m => m.position.y = 0));
  const ti = TABLES.findIndex(T => T.ink === TABLE_OF[ink]), fi = ['ember', 'tide', 'star', 'moss'].indexOf(TABLE_OF[ink]);
  [hallBanners[fi], hallBanners[4 + ti]].forEach(b => { if (!b) return; b.amp = 0.5; tween(2.5, k => b.amp = 0.5 + (b.amp0 - 0.5) * k); });
}
const exposure = v => E.renderer.toneMappingExposure = v;

// ---------------------------------------------------------------- the cast in each scene
const LINE = { stub: -1.8, stua: -1.2, cordelia: -0.6, ada: 0, wren: 0.6, mibs: 1.2, theo: 1.8 };
const LINE_Z = -14.2, INK_SPOT = [0, 0, -16.55, Math.PI];
let toad = null;
async function firstYears(at) {   // at(id) -> [x, z, ry]
  const ids = { cordelia: 'cordelia', ada: 'ada', mibs: 'mibs', theo: 'theo', stua: 'stu-a', stub: 'stu-b' };
  for (const [k, id] of Object.entries(ids)) { const [x, z, ry] = at(k); const p = await person(id, [x, 0, z], ry); CAST[k] = { p }; }
  const [x, z, ry] = at('wren'); place(wren, [x, 0, z, ry]);
  toad = makeToad(); toad.scale.setScalar(0.9); CAST.theo.p.userData.attach('head', toad, V3(0, 0.24, 0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
}
async function headTable(withVale) {
  const seatY = 0.9 + 0.55 + 0.075 - SIT_ADULT, seatZ = -26.3;
  CAST.nightingale = { p: await person('nightingale', [-2.2, seatY, seatZ], 0, true) };
  CAST.ashgrove = { p: await person('ashgrove', [2.2, seatY, seatZ], 0, true) };
  if (withVale) CAST.vale = { p: await person('vale', [0, seatY, seatZ], 0, true) };
}

// ================================================================ 1. Into the Hall of Echoes
async function sceneEnter() {
  music.cue('hall');
  await card('The Hall of Echoes', 'Quillmoor Academy, the first night', async () => {
    enter('hall'); clearPeople(); S.quill.visible = true; setStars(0); exposure(1.05); echoesOn = true;
    // the first-years come down the carpet in pairs
    const start = { cordelia: [-0.45, 11.0], stua: [0.45, 11.0], ada: [-0.45, 12.2], wren: [0.45, 12.2], mibs: [-0.45, 13.4], theo: [0.45, 13.4], stub: [0, 14.6] };
    await firstYears(k => [start[k][0], start[k][1], Math.PI]);
    await headTable(true);
    CAST.quibble = { p: await person('quibble', [0, 0, 9.6], Math.PI) };
    shot('doors', true);
  });
  // everyone walks; the talking happens on the way
  const walks = [walkTo(CAST.quibble.p, -1.7, -16.2, 0.95)];
  for (const k of Object.keys(LINE)) walks.push(walkTo(k === 'wren' ? wren : CAST[k].p, LINE[k], LINE_Z, 0.95));
  await talk([
    [null, 'The doors of the Hall of Echoes swung open, and three hundred students went quiet at once.'],
    [null, 'There were four long tables, a thousand floating candles, and no ceiling at all. Only the night sky, full of real stars.', { shot: 'ceiling' }],
    ['theo', 'Wow.', { do: () => { followWren(); echo('wow... wow... wow...'); } }],
    ['theo', 'Why did it say it back?'],
    ['ada', 'Rule two. In the Hall of Echoes, everything you say comes back to you. So be careful what you say.'],
    ['mibs', 'COOL!', { do: () => echo('COOL! cool! cool...') }],
    ['ada', 'That was the opposite of careful.'],
  ]);
  await talk([
    ['quibble', 'This way, first-years! Mind the candle wax, mind the prefects, and mind my eyebrows. They are still growing back.'],
    [null, 'Professor Barnaby Quibble taught Spellcraft. He was cheerful, he was round, and he was very slightly singed at the edges.'],
    ['cordelia', 'My mother says he set fire to the Spellcraft classroom four times last year.'],
    ['mibs', 'Only four?'],
  ]);
  await Promise.all(walks);
  for (const k of Object.keys(LINE)) (k === 'wren' ? wren : CAST[k].p).rotation.y = Math.PI;
  await turnTo(CAST.quibble.p, 0.5);
  await talk([
    [null, 'At the far end of the Hall, on a stone pillar, a pool of ink turned slowly in a glass bowl. Above it, all by itself, floated a long silver quill.', { shot: 'well' }],
    ['ada', 'The Founders’ Quill. It sorts every first-year into an Ink. It has never once been wrong. Rule one.', { shot: 'line' }],
    ['theo', 'What happens if it can’t decide?'],
    ['ada', 'It always decides.'],
    ['theo', 'But what if it CAN’T?'],
    ['quibble', 'First, a tradition! Every new class gives the Hall one thing before the Inking: a constellation of its very own.', { shot: 'quibble' }],
    ['quibble', 'A word spelled in here echoes all the way up. Spell it well, and it stays there as a star. And I am told that one of you spells rather well. Miss Ashby?'],
    ['wren', 'Me?', { shot: 'wren', face: ['wren', { surprised: 0.8, happy: 0 }] }],
    ['quibble', 'Six words, Miss Ashby, and six new stars. No casting needed. Just spell them true.', { shot: 'quibble' }],
  ]);
  wren.userData.A.face = null;
  await walkTo(wren, 0, -15.2, 0.9); await turnTo(wren, 0);
  await practice(6, 'Stars for the ceiling', { onCorrect: (n, w) => wordToStar(n, w) }, 'starspell');
  await wait(2.4);
  shot('ceiling', false, 0.8); await wait(1.2);
  SND.magic(); await tween(2.0, k => lineMat.opacity = 0.85 * k); FX.cheer(1.5);
  await talk([
    [null, 'Six stars, high in the vault. Then thin silver lines joined them, and every student in the Hall looked up.'],
    ['mibs', 'It’s a QUILL!', { do: () => echo('a quill... a quill...') }],
    ['quibble', 'A quill! Oh, well done. The Hall approves. I can tell. It is humming.', { shot: 'quibble' }],
  ]);
  await walkTo(wren, LINE.wren, LINE_Z, 0.9); wren.rotation.y = Math.PI;
  save(1);
}

// ================================================================ 2. The Inking
async function sceneInking() {
  music.cue('hall');
  await card('The Inking', 'One name, one quill, four Inks', async () => {
    enter('hall'); clearPeople(); S.quill.visible = true; setStars(6, 0.85); exposure(1.05); echoesOn = true;
    inkTop.material.opacity = 0; beam.material.opacity = 0; inkLight.intensity = 0;
    await firstYears(k => [LINE[k], LINE_Z, Math.PI]);
    await headTable(false);
    CAST.vale = { p: await person('vale', [-0.9, 0, -19.0], 0.25) };
    CAST.quibble = { p: await person('quibble', [-1.7, 0, -16.2], 0.5) };
    shot('vale', true);
  });
  await talk([
    [null, 'Archmistress Seraphine Vale was older than the castle’s oldest staircase. Her silver braid was woven with ribbons of glowing handwriting, and it moved a little when she spoke.'],
    ['vale', 'Welcome to Quillmoor. In a moment, each of you will write your name with the Founders’ Quill. The ink will tell us what it sees in you.'],
    ['vale', 'Ember Ink, for courage.', { shot: 'ember', do: () => cheer('ember', 0.6) }],
    ['vale', 'Tide Ink, for loyalty and kindness.', { shot: 'tide', do: () => cheer('tide', 0.6) }],
    ['vale', 'Starlight Ink, for curiosity and imagination.', { shot: 'star', do: () => cheer('starlight', 0.6) }],
    ['vale', 'And Moss Ink, for patience and cleverness.', { shot: 'moss', do: () => cheer('moss', 0.6) }],
    ['vale', 'Every Ink is a good Ink. Cordelia Thorne.', { shot: 'vale' }],
  ]);
  // ---- Cordelia, then two quick ones
  async function inkOne(k, name, ink, lines = [], after = null) {
    const p = CAST[k].p; await walkTo(p, INK_SPOT[0], INK_SPOT[2], 0.9); p.rotation.y = Math.PI; p.userData.A.cast = 0.9;
    shot('well', false, 1.4); await writeName(name); await wait(0.5); await inkTo(ink); await wait(1.0);
    if (lines.length) await talk(lines);
    if (after) await after();
    inkClear();
    const side = { ember: -3.4, tide: -2.6, starlight: 2.6, moss: 3.4 }[ink];
    walkTo(p, side, -13.2, 1.0).then(() => { if (ink !== 'starlight' || k === 'cordelia') p.visible = false; else { p.position.set(LINE[k] + 0.25, 0, -12.6); p.rotation.y = Math.PI; } });
    await wait(0.8);
  }
  await inkOne('cordelia', 'Cordelia Thorne', 'ember', [
    [null, 'The ink flashed crimson and gold, and the Ember table roared.'],
    ['cordelia', 'Obviously.', { shot: 'line' }],
  ]);
  await talk([['vale', 'Hamish Pell.', { shot: 'vale' }]]);
  await inkOne('stua', 'Hamish Pell', 'tide');
  await talk([['vale', 'Priya Lakhani.', { shot: 'vale' }]]);
  await inkOne('stub', 'Priya Lakhani', 'moss');
  await talk([['vale', 'Ada Finch.', { shot: 'vale' }]]);
  await inkOne('ada', 'Ada Finch', 'starlight', [
    [null, 'Starlight. Violet and silver, like a sky just after the sun goes down.'],
    ['ada', 'As predicted.', { shot: 'line' }],
  ]);
  await talk([['vale', 'Mabel Castillo.', { shot: 'vale' }]]);
  await inkOne('mibs', 'Mabel Castillo', 'starlight', [
    ['mibs', 'YES! STARLIGHT!', { shot: 'line', do: () => echo('YES! yes! yes...') }],
    ['mibs', 'Sorry. I mean: yes. Starlight.'],
  ]);
  await talk([['vale', 'Theodore Okoro-Pemberton.', { shot: 'vale' }]]);
  await inkOne('theo', 'Theodore Okoro-Pemberton', 'starlight', [], async () => {
    await talk([
      ['theo', 'Starlight? Really? Oh, thank goodness. Sir Reginald, we did it!', { shot: 'well' }],
      ['reginald', 'CROAK.', { do: () => { FX.croak(); echo('CROAK... croak... croak...', 3, 18); setTimeout(() => FX.cheer(0.7), 1600); } }],
      [null, 'Sir Reginald’s croak went around the Hall three times. Even the Archmistress smiled.'],
    ]);
  });
  // ---- Wren
  await talk([
    ['vale', 'Wren Ashby.', { shot: 'vale' }],
    ['crowd', 'Ashby? Like Rosalind Ashby?', { shot: 'lineWide', do: () => { FX.murmur(); echo('Ashby... Ashby... Ashby...', 3, 18); } }],
    [null, 'Wren didn’t know why the name made everyone whisper. She walked up to the well anyway, with Grandma’s quill in her pocket and her heart going like a drum.'],
  ]);
  await walkTo(wren, INK_SPOT[0], INK_SPOT[2], 0.85); wren.rotation.y = Math.PI;
  await talk([['vale', 'Write your name, Wren. Your family name will do.', { shot: 'vale' }]]);
  await ask('ashby', 'Write your family name with the Founders’ Quill', tries => tries > 1 ? 'It’s the name on your Quillmoor letter: <b>A, S, H, B, Y</b>.' : 'Not quite! Your family name, the same as Grandma Rosalind’s.', 'well');
  wren.userData.A.cast = 0.9; await writeName('Wren Ashby'); await wait(0.7);
  // ---- black
  inkTop.material.color.set(INKC.black); FX.silence(); music.cue(null, { fade: 1.2 });
  await tween(1.6, k => { inkTop.material.opacity = k; exposure(1.05 - k * 0.62); });
  nameSp.userData.draw(1, '#16101e', '#8a6ae8');
  echoesOn = false;
  setTimeout(() => music.cue('mystery', { fade: 6 }), 9000);   // after the silence, something stirs
  await talk([
    [null, 'The ink turned black. Not dark blue, not deep purple. Black, like the space between the stars.', { shot: 'well' }],
    [null, 'And the Hall of Echoes, which had not been quiet for three hundred years, went completely silent.', { shot: 'dark' }],
    ['wren', 'Is that... bad?', { shot: 'wren', face: ['wren', { surprised: 1, happy: 0 }] }],
    [null, 'Nothing answered her. Not even an echo.'],
  ]);
  const ng = CAST.nightingale.p; ng.userData.A.sit = 0; ng.position.y = 0.9;
  await talk([
    ['nightingale', 'Black. Archmistress, that is not one of the four.', { shot: 'nightingale' }],
    ['ashgrove', 'Fascinating. Quite fascinating.', { shot: 'ashgrove' }],
    ['quibble', 'Seraphine? Should I fetch someone? Should I fetch... everyone?', { shot: 'quibble' }],
    ['vale', 'Sit down, Vesper. Nobody needs fetching.', { shot: 'vale' }],
    ['vale', 'The last time this well turned black was three hundred years ago. It is not a punishment, Wren. It is a question. The ink is waiting for you to answer it.'],
    ['wren', 'How do I answer it?', { shot: 'wren' }],
    ['vale', 'The way you answer everything, I suspect. Spell. As many words as you have.', { shot: 'vale' }],
  ]);
  ng.userData.A.sit = 1; ng.position.y = 0.9 + 0.55 + 0.075 - SIT_ADULT;
  wren.userData.A.face = null;
  await castSpell(7, 'Wake the ink', {
    onCast: (n, T, ok) => {
      if (!ok) { tween(1.0, k => { inkTop.material.color.set(INKC.black).lerp(new THREE.Color(INKC.starlight), Math.sin(k * Math.PI) * 0.4); }); return; }
      setTimeout(async () => {
        inkTop.material.color.set(INKC.starlight); beam.material.color.set(INKC.starlight); inkLight.color.set(INKC.starlight);
        nameSp && nameSp.userData.draw(1, '#ffffff', INKC.starlight); FX.chime(880);
        tween(2.2, k => { exposure(0.43 + k * 0.62); beam.material.opacity = 0.75 * k; inkLight.intensity = 4.5 * k; hall.sky.uFlood.value.set(INKC.starlight).multiplyScalar(0.18 * Math.sin(k * Math.PI)); });
        hall.flare.col.set(INKC.starlight); hall.flare.amt = 1; hall.flare.rise = 1;
        echoesOn = true; setTimeout(() => cheer('starlight', 1.6), 900); music.cue('theme', { fade: 1.5, from: 34.6 });   // straight into the full orchestra
      }, 900);
    },
    weak: m => `The black ink ripples, then goes still. A ${m}-word spell is not enough to wake it. It needs a Blaze: <b>7</b> in a row!`,
  });
  await wait(3.4);
  await talk([
    [null, 'The black ink swirled, and swirled, and turned violet and silver all at once.', { shot: 'well' }],
    ['vale', 'Starlight Ink.', { shot: 'vale', do: () => echo('Starlight... Starlight... Starlight...', 3, 16) }],
    [null, 'Then every echo the Hall had been holding in came out at once, and the Starlight table cheered loudest of all.', { shot: 'star' }],
    ['vale', 'Off you go, Miss Ashby. You will want to eat something. Black ink makes one hungry.', { shot: 'vale' }],
  ]);
  hall.sky.uFlood.value.set(0, 0, 0); inkClear();
  save(2);
}

// ================================================================ 3. The feast
const desserts = [];
function makeDessert(kind) {
  const g = new THREE.Group(), m = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55 }, o));
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.02, 24), m('#f2ece0', { roughness: 0.2 })); g.add(plate);
  if (kind === 0) {          // a pudding with cream and a cherry
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m('#5a2a14')); p.position.y = 0.01; p.scale.y = 1.2; g.add(p);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m('#fff6e8')); cr.position.y = 0.1; cr.scale.y = 0.5; g.add(cr);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), m('#c8102a', { roughness: 0.2 })); ch.position.y = 0.15; g.add(ch);
  } else if (kind === 1) {   // a layer cake
    [['#f4e0c0', 0.05], ['#e86a8a', 0.012], ['#f4e0c0', 0.05]].reduce((y, [c, h]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, h, 24), m(c)); l.position.y = y + h / 2; g.add(l); return y + h; }, 0.01);
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), m(['#8a6ae8', '#ffd25a', '#5ac8e8'][k % 3], { emissive: 0x221133 })); const a = k / 6 * Math.PI * 2; b.position.set(Math.cos(a) * 0.08, 0.13, Math.sin(a) * 0.08); g.add(b); }
  } else {                   // a glowing star tart
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.04, 20), m('#d8a050')); t.position.y = 0.03; g.add(t);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.01, 20), m('#8a6ae8', { emissive: 0x6a4ab0, emissiveIntensity: 0.8 })); f.position.y = 0.055; g.add(f);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
function makeFlower() {
  const g = new THREE.Group(), stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.5, 8), new THREE.MeshStandardMaterial({ color: '#3d8a34' })); stem.position.y = 0.25; g.add(stem);
  const head = new THREE.Group(); head.position.y = 0.52; head.rotation.x = 0.5; g.add(head);
  const pm = new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.5, side: THREE.DoubleSide });
  for (let k = 0; k < 12; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), pm); const a = k / 12 * Math.PI * 2; p.scale.set(0.45, 0.12, 1); p.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08); p.rotation.y = -a + Math.PI / 2; head.add(p); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshStandardMaterial({ color: '#6a3a14', roughness: 0.9 })); c.scale.y = 0.5; head.add(c);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), stem.material); leaf.scale.set(1, 0.15, 0.4); leaf.position.set(0.04, 0.2, 0); leaf.rotation.z = 0.5; g.add(leaf);
  return g;
}
const SEAT = { ada: 6.75, wren: 7.8, theo: 8.85, mibs: 9.9 }, BENCH_X = 3.2 - 1.02, TOP = 0.87;
async function sceneFeast() {
  music.cue('home');
  await card('The Welcome Feast', 'The Starlight table', async () => {
    enter('hall'); clearPeople(); S.quill.visible = true; setStars(6, 0.85); exposure(1.05); echoesOn = true; hall.flare.amt = 0;
    inkTop.material.opacity = 0; beam.material.opacity = 0; inkLight.intensity = 0; clearName();
    desserts.forEach(d => d.parent && d.parent.remove(d)); desserts.length = 0;
    for (const k of ['ada', 'theo', 'mibs']) { const p = await person(k, [BENCH_X, 0.36, SEAT[k]], Math.PI / 2, true, null, { ink: 'starlight' }); CAST[k] = { p }; }
    wren.position.set(BENCH_X, 0.36, SEAT.wren); wren.rotation.y = Math.PI / 2; wren.userData.A.sit = 1;
    toad = makeToad(); toad.scale.setScalar(0.9); CAST.theo.p.userData.attach('head', toad, V3(0, 0.24, 0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
    await headTable(true);
    CAST.cordelia = { p: await person('cordelia', [1.2, 0, 13.5], Math.PI, false, null, { ink: 'ember' }) };
    shot('feast', true);
  });
  await talk([
    [null, 'The Starlight table was the loudest table in the Hall, and Wren was sitting right in the middle of it.'],
    ['mibs', 'BLACK INK! Nobody has had black ink in three hundred years! Do you know what that MEANS?', { shot: 'mibs' }],
    ['ada', 'Nobody knows what it means. That is what it means.', { shot: 'ada' }],
    ['wren', 'Grandma Rosalind never told me any of this. She never even told me she could do magic.', { shot: 'wrenF' }],
    ['ada', 'Then we find out. Together. That is what friends are for. I read it in a book.', { shot: 'ada' }],
    ['theo', 'I’m too nervous to eat. Maybe some bread. I’ll just spell up a little flour for it.', { shot: 'theo' }],
  ]);
  // ---- flour, flower
  const fl = makeFlower(); fl.position.set(3.2, TOP, 8.95); fl.scale.setScalar(0.01); addThing(fl, hall.root); FX.poof(); shot('flower', false, 1.6);
  await tween(1.2, k => fl.scale.setScalar(0.01 + k * 1.6));
  await talk([
    ['mibs', 'Ha! That’s not flour. That’s a FLOWER!', { shot: 'mibs' }],
    ['theo', 'Every time. EVERY time.', { shot: 'theo' }],
    ['ada', 'Rule nineteen. Dessert only comes to a table when someone at it casts a Glow. Five words, Wren.', { shot: 'ada' }],
    ['theo', 'Please. Before I accidentally make a pair of pears.', { shot: 'theo' }],
  ]);
  // ---- dessert
  wren.userData.A.sit = 0; place(wren, [1.75, 0, SEAT.wren, Math.PI / 2]);
  await castSpell(5, 'Call the dessert', {
    shot: 'dessert',
    onCast: (n, T, ok) => {
      if (!ok) return;
      setTimeout(() => { for (let i = 0; i < 9; i++) setTimeout(() => {
        const d = makeDessert(i % 3), z = 5.6 + i * 0.6, x = 3.2 + (i % 2 ? 0.18 : -0.18); d.position.set(x, TOP, z); d.scale.setScalar(0.01); d.rotation.y = i; addThing(d, hall.root); desserts.push(d); FX.poof();
        tween(0.5, k => d.scale.setScalar(0.01 + k * (1 + Math.sin(k * Math.PI) * 0.3)));
      }, i * 160); }, 1200);
    },
    weak: m => `A ${m}-word Spark! One very small biscuit appears, and then runs away. Dessert needs a Glow: <b>5</b> in a row!`,
  });
  place(wren, [BENCH_X, 0.36, SEAT.wren, Math.PI / 2]); wren.userData.A.sit = 1;
  await talk([
    [null, 'Puddings. Cakes with sugared stars on top. Tarts that glowed faintly violet. The whole Starlight table cheered.', { shot: 'feast', do: () => cheer('starlight', 0.8) }],
    ['mibs', 'Best. Inking. EVER.', { shot: 'mibs' }],
  ]);
  // ---- Cordelia passes
  const cd = CAST.cordelia.p; shot('cordelia'); await walkTo(cd, 1.2, 8.3, 1.0); await turnTo(cd, -Math.PI / 2 + 0.2);
  await talk([
    ['cordelia', 'Black ink, Ashby. Do you know who had it last?', { shot: 'cordelia' }],
    ['wren', 'No.', { shot: 'wrenF' }],
    ['cordelia', 'Neither does anyone else. That’s what worries them.', { shot: 'cordelia' }],
  ]);
  walkTo(cd, 1.2, 2.5, 1.0).then(() => cd.visible = false);
  await talk([
    ['theo', 'Is she always like that?', { shot: 'theo' }],
    ['ada', 'Statistically, yes.', { shot: 'ada' }],
  ]);
  // ---- Professor Plod
  const plod = makeTortoise(); plod.scale.setScalar(0.7); plod.position.set(2.72, TOP + 0.03, 3.2); plod.userData.S.mode = 'walk'; addThing(plod, hall.root);
  const note = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.14), new THREE.MeshStandardMaterial({ color: '#f4ead2', roughness: 0.8 })); note.position.set(0, 0.42, 0); note.rotation.y = 0.3; plod.add(note);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.008, 12), new THREE.MeshStandardMaterial({ color: '#8a6ae8', emissive: 0x4a2a90 })); seal.position.set(0, 0.008, 0); note.add(seal);
  shot('plodCrawl'); const crawl = tween(9, k => plod.position.z = 3.2 + k * 4.2);
  await talk([
    ['theo', 'Um. Is that tortoise coming toward us?', { shot: 'theo' }],
    ['mibs', 'That’s Professor Plod! He teaches here. Very, very slowly.', { shot: 'mibs' }],
    ['ada', 'He left the head table during the Archmistress’s speech.', { shot: 'ada' }],
  ]);
  await crawl; plod.userData.S.mode = 'idle'; shot('plod');
  await talk([
    [null, 'Professor Plod stopped in front of Wren’s plate. There was a note on his shell, sealed in violet wax.'],
    [null, '<i>Miss Ashby. Black is not an ending. Come and find me when you have a question worth asking. S.V.</i>'],
    ['wren', 'What question?', { shot: 'wrenF' }],
  ]);
  shot('valeFar', false, 0.9); await wait(1.6);
  await talk([
    [null, 'At the head table, the Archmistress raised her <b class="bee">goblet</b>, just a little, in Wren’s direction.', { do: () => { const v = CAST.vale && CAST.vale.p; if (v) { v.userData.A.gesture = 'raise'; v.userData.A.face = { happy: 0.7 }; setTimeout(() => { v.userData.A.gesture = null; }, 2600); } } }],
    [null, 'Then, very softly, so softly that Wren was sure nobody else could hear it, the Hall of Echoes whispered one word back to her. It was a word she had never said.', { shot: 'hallWide' }],
  ]);
  echo('Keeper... keeper... keeper...', 3, 30); await wait(2.4);
  save(3);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 2</div><h2>Next: First Classes</h2>
    <p>Spellcraft with Professor Quibble, plants that sulk in Greenwords, a disastrous first flight on a giant quill, and a castle with hundreds of rooms to explore. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch3">Begin Chapter 3</a><button class="btn ghost" id="again">Play Chapter 2 again</button></div>`;
  $('end').classList.add('show');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('hall'); place(wren, [0.6, 0, 3, Math.PI]); shot('hallWide', true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(2, +jump)); // ?scene=0..2 for testing
music.cue('theme');
const RUN = [sceneEnter, sceneInking, sceneFeast];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 3 ? 'Continue Chapter 2' : 'Begin Chapter 2';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = from; i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 3 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C2 = { E, hall, R, S, RUN, play, CROWD, setStars, inkTo, cheer, echo };
