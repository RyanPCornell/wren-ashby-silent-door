// Chapter 8: Beneath the Silent Door (the finale of Book 1).
// Cordelia has been guarding the Door all along. Below it, three trials made for three friends: Theo's riddle of
// sound-alike words, Mibs's bridge of sleeping stone tortoises, Ada's gate of spelling rules. In the Heart of
// Light, kind Professor Ashgrove turns out to be the Unspeller's servant, the Unspeller rises as a storm of
// crossed-out letters, and Wren, with her friends' hands on her shoulders, chains a Legendary ten-word spell.
// The Unspeller's shadow escapes with a scrap of map that shows seven more doors.
// Bee words in the dialogue are wrapped in <b class="bee"> so they show in their own colour.
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeStory, V3, wait } from './story.js?v=35';
import { stairhall } from './rooms3.js?v=14';
import { vault } from './rooms8.js?v=8';
import { makeToad, makeInkpup } from './creatures.js?v=2';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch8';
const B = w => `<b class="bee">${w}</b>`;   // a bee word, bold and coloured
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 8: <i>Beneath the Silent Door</i></p>
  <p>Three trials, one rival who isn’t what she seems, and the hungry thing at last.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch7">Back to Chapter 7</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const E = makeEngine($('c'));
$('loading').textContent = 'Unsealing the door...';
const R = { stairhall: stairhall(), vault: vault() };
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], cordelia: ['Cordelia', '#ff8a9a'], reginald: ['Sir Reginald', '#c8d870'],
  comma: ['Comma', '#b8a8ff'], door: ['The door', '#e4eeff'], ashgrove: ['Professor Ashgrove', '#f0c890'], unspeller: ['The Unspeller', '#ff7a6a'],
  nightingale: ['Professor Nightingale', '#b8b8c8'], vale: ['Archmistress Vale', '#d8c8ff'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, shot, person, clearPeople, walkTo, turnTo, tween, castSpell, practice, ask, cam } = S;
E.bloom.threshold = 0.85;
const exposure = v => { E.renderer.toneMappingExposure = v; };
const FOG = new THREE.FogExp2(0x07060c, 0.03);
S.hooks.enter.push(name => { E.scene.add(wren); wren.userData.A.sit = 0; wren.rotation.set(0, 0, 0); E.scene.fog = name === 'vault' ? FOG : null; });

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500, sweep) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(hz, a.currentTime + t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + t0 + dur);
  const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  lock(i = 0) { tone(520 + i * 130, 0, 0.6, 'triangle', 0.06); tone(1040 + i * 260, 0.05, 0.8, 'sine', 0.03); },
  rumble(d = 2) { for (let k = 0; k < d * 6; k++) hiss(k * 0.16, 0.4, 0.07, 120 + Math.random() * 80); tone(50, 0, d, 'sawtooth', 0.03, 40); },
  whisper() { for (let k = 0; k < 3; k++) hiss(k * 0.5, 0.45, 0.05, 2400, 1200); },
  rise(k = 0) { tone(110 + k * 20, 0, 1.4, 'sawtooth', 0.025, 90); hiss(0, 1.2, 0.06, 300, 900); tone(440 + k * 110, 0.9, 0.6, 'triangle', 0.04); },
  clap() { for (let k = 0; k < 6; k++) hiss(k * 0.42, 0.06, 0.18, 2200); },
  storm() { for (let k = 0; k < 14; k++) hiss(k * 0.15, 0.5, 0.07, 400 + Math.random() * 1600, 200); tone(70, 0, 2.5, 'sawtooth', 0.04, 55); },
  scratch() { for (let k = 0; k < 5; k++) hiss(k * 0.09, 0.08, 0.1, 3800, 1200); },
  shatter() { for (let k = 0; k < 14; k++) tone(1600 + Math.random() * 2000, k * 0.03, 0.3, 'triangle', 0.03); hiss(0, 0.9, 0.1, 4000, 1000); },
  yip(k = 0) { tone(900 + k * 60, 0, 0.12, 'triangle', 0.05, 1400 + k * 60); },
  hum() { tone(220, 0, 3.5, 'sine', 0.05); tone(221.5, 0, 3.5, 'sine', 0.05); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- little helpers
const INK_OF = { theo: 'starlight', mibs: 'starlight', ada: 'starlight', cordelia: 'ember' };
async function kid(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry, false, null, INK_OF[id] ? { ink: INK_OF[id] } : {}); CAST[id] = { p }; return p; }
async function grown(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry); CAST[id] = { p }; return p; }
function standWren([x, y, z, ry]) { wren.position.set(x, y, z); wren.rotation.y = ry; wren.userData.A.sit = 0; }
function hold(p, bone, obj, off) { const ry = p.rotation.y; p.rotation.y = 0; p.updateMatrixWorld(true); p.userData.attach(bone, obj, off); p.rotation.y = ry; return obj; }
function toadOn(theo) { const t = makeToad(); t.scale.setScalar(0.9); hold(theo, 'head', t, V3(0, 0.24, 0)); S.tickers.add(t.tick); S.people.push(t); CAST.reginald = { p: t }; return t; }
function thing(obj, name) { S.room.g.add(obj); S.people.push(obj); if (obj.tick) S.tickers.add(obj.tick); if (name) CAST[name] = { p: obj }; return obj; }
const face = (p, x, z) => Math.atan2(x - p.position.x, z - p.position.z);          // the ry that turns p toward (x, z)
// a close shot of p, from the direction p is facing (d metres out, nudged sideways by side)
function fs(p, d = 1.6, side = 0.3, y = 1.12) { const a = p.rotation.y, x = p.position.x, z = p.position.z, by = p.position.y;
  return [[x + Math.sin(a) * d + Math.cos(a) * side, by + y, z + Math.cos(a) * d - Math.sin(a) * side], [x, by + 0.97, z]]; }
const glowTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(220,230,255,0.5)');
function puff(pos, col = '#c8d8ff', n = 10, size = 0.35) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); E.scene.add(s);
    const v = V3((Math.random() - 0.5) * 1.2, Math.random() * 0.9, (Math.random() - 0.5) * 1.2);
    tween(0.9 + Math.random() * 0.4, (k2, raw) => { s.position.addScaledVector(v, 0.016); const sc = size * (0.4 + raw * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - raw; }).then(() => { E.scene.remove(s); s.material.dispose(); });
  }
}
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
  const back = V3(wren.position.x - Math.sin(wren.rotation.y) * 0.55 + Math.cos(wren.rotation.y) * 0.3, wren.position.y + 0.05, wren.position.z - Math.cos(wren.rotation.y) * 0.55 - Math.sin(wren.rotation.y) * 0.3);
  const d = back.clone().sub(comma.position); d.y = 0; const L = d.length(); comma.position.y = back.y;
  if (L > 0.12) { d.normalize(); comma.position.addScaledVector(d, Math.min(L, (L > 1.2 ? 2.6 : 1.4) * dt)); comma.rotation.y = Math.atan2(d.x, d.z); comma.userData.S.mode = 'walk'; } else comma.userData.S.mode = 'idle'; };
S.extra.add(follow);
function makeComma() { comma = makeInkpup('#1c1430'); comma.scale.setScalar(0.85); const st = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(0, 0.36, 0.2); st.rotation.x = -0.6; comma.add(st);
  comma.position.set(wren.position.x + 0.4, wren.position.y + 0.05, wren.position.z + 0.3); thing(comma, 'comma'); comma.userData.stay = false; return comma; }

let theo, mibs, ada, cord;
async function setFriends(sp) { theo = await kid('theo', sp.theo); toadOn(theo); mibs = await kid('mibs', sp.mibs); ada = await kid('ada', sp.ada); cord = await kid('cordelia', sp.cordelia); makeComma(); }
const ALL = () => [theo, mibs, ada, cord];

// ---------------------------------------------------------------- the Unspeller: a storm of crossed-out letters in the shape of someone tall
function makeUnspeller(at) {
  const g = new THREE.Group(); g.position.copy(at); const L = 'ABCDEFGHIJKLMNOPRSTUVWXYZ', items = [];
  const radius = y => y > 4.1 ? 0.55 * Math.sqrt(Math.max(0, 1 - ((y - 4.6) / 0.6) ** 2)) + 0.05 : y > 3.4 ? 1.25 : 0.35 + (y / 3.4) * 0.85;   // head, shoulders, a body that narrows to a whirl
  for (let i = 0; i < 190; i++) { const s = wordSprite(L[(Math.random() * L.length) | 0], '#ff3a2a', 0.26 + Math.random() * 0.16); const y = Math.random() * 5.2;
    s.userData = { a: Math.random() * Math.PI * 2, y, r: radius(y) * (0.7 + Math.random() * 0.4), sp: (0.6 + Math.random() * 0.9) * (Math.random() < 0.5 ? 1 : -1) }; s.material.opacity = 0; g.add(s); items.push(s); }
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(10,0,14,0.95)', 'rgba(20,0,20,0.5)'), transparent: true, depthWrite: false, opacity: 0 })); core.scale.set(3.0, 6.0, 1); core.position.y = 2.6; g.add(core);
  const eyes = [-1, 1].map(s => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff2a1a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); e.scale.setScalar(0.42); e.position.set(s * 0.2, 4.65, 0.3); g.add(e); return e; });
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff2a10', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); aura.scale.set(4.2, 7.5, 1); aura.position.y = 2.8; g.add(aura);
  const light = new THREE.PointLight('#ff3a2a', 0, 14, 1.3); light.position.set(0, 3, 1.2); g.add(light); g.scale.setScalar(1.3);
  g.k = 0; g.blown = false;
  g.tick = (dt, t) => { if (g.blown) return; items.forEach(s => { const u = s.userData; u.a += u.sp * dt; s.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t * 2 + u.a) * 0.06, Math.sin(u.a) * u.r * 0.7); s.material.opacity = g.k * 0.95; });
    core.material.opacity = g.k * 0.9; aura.material.opacity = g.k * (0.3 + Math.sin(t * 1.7) * 0.06); eyes.forEach(e => { e.material.opacity = g.k * (0.8 + Math.sin(t * 5) * 0.2); }); light.intensity = g.k * 6; core.scale.set(3.0 + Math.sin(t * 1.3) * 0.2, 6.0, 1); };
  g.blast = () => { g.blown = true; items.forEach(s => { const v = s.position.clone().setY(s.position.y - 2.5).normalize().multiplyScalar(4 + Math.random() * 4); tween(1.4, (k, raw) => { s.position.addScaledVector(v, 0.016); s.material.opacity = 0.95 * (1 - raw); }); });
    tween(1.0, k => { core.material.opacity = 0.85 * (1 - k); aura.material.opacity = 0.3 * (1 - k); eyes.forEach(e => e.material.opacity = 1 - k); light.intensity = 3.5 * (1 - k); }); };
  thing(g); return g;
}
// the scrap of map the shadow carries off: eight little doors, one of them this one
function mapScrap() {
  const t = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d');
    x.fillStyle = '#d8c49a'; x.beginPath(); x.moveTo(10, 20); for (let i = 0; i <= 20; i++) x.lineTo(10 + i * 24.6, 14 + Math.sin(i * 2.3) * 8); for (let i = 0; i <= 15; i++) x.lineTo(500 + Math.sin(i * 1.7) * 7, 20 + i * 23); for (let i = 20; i >= 0; i--) x.lineTo(10 + i * 24.6, 370 + Math.sin(i * 1.9) * 8); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(90,60,30,0.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 300); x.bezierCurveTo(160, 80, 300, 360, 460, 90); x.stroke();
    const doors = [[70, 290], [130, 160], [200, 250], [250, 120], [300, 300], [360, 190], [410, 280], [450, 95]];
    doors.forEach(([dx, dy], i) => { x.fillStyle = i === 0 ? '#5a2a1a' : '#3a2a1a'; x.fillRect(dx - 12, dy - 20, 24, 34); x.beginPath(); x.arc(dx, dy - 20, 12, Math.PI, 0); x.fill(); if (i === 0) { x.strokeStyle = '#c82a1a'; x.lineWidth = 4; x.beginPath(); x.moveTo(dx - 20, dy + 18); x.lineTo(dx + 20, dy - 34); x.stroke(); } });
    x.fillStyle = 'rgba(60,40,20,0.8)'; x.font = 'italic 26px Georgia'; x.fillText('the Eight First Words', 150, 50); return c; })());
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.68), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9, emissive: '#3a2a1a', emissiveIntensity: 0.4 })); m.castShadow = false; return m;
}

// ================================================================ 1. The Silent Door
async function sceneDoor() {
  const room = R.stairhall, GY = room.GY, BZ = room.BZ, DOORSH = [[0.35, GY + 1.25, BZ - 13.2], [0, GY + 1.25, BZ - 14.9]];
  const doorG = room.door.light.parent, panel = doorG.children[0];
  // what's behind the door: stone steps going down into the dark
  if (!doorG.userData.hole) { const c = document.createElement('canvas'); c.width = 256; c.height = 448; const x = c.getContext('2d'); x.fillStyle = '#020204'; x.fillRect(0, 0, 256, 448);
    for (let k = 0; k < 9; k++) { const y = 448 - k * 30 - 20, w = 240 - k * 16, a = Math.max(0, 0.75 - k * 0.09); x.fillStyle = `rgba(150,160,200,${a})`; x.fillRect(128 - w / 2, y, w, 10); x.fillStyle = `rgba(70,74,100,${a * 0.8})`; x.fillRect(128 - w / 2, y + 10, w, 18); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 2.26), new THREE.MeshBasicMaterial({ map: t })); hole.position.set(0, 1.15, -0.03); hole.visible = false; doorG.add(hole); doorG.userData.hole = hole; }
  const hole = doorG.userData.hole;
  await card('Saturday, Midnight', 'The Silent Door', async () => {
    enter('stairhall'); clearPeople(); S.quill.visible = true; room.fly.userData.swing = 0;
    room.door.seam.opacity = 0.5; room.door.light.intensity = 0.6; panel.position.y = 1.15; panel.visible = true; hole.visible = false;
    standWren([0, GY, BZ - 9.5, Math.PI]);
    await setFriends({ theo: [-0.75, GY, BZ - 9.3, Math.PI - 0.15], mibs: [0.75, GY, BZ - 9.3, Math.PI + 0.15], ada: [0.4, GY, BZ - 8.6, Math.PI], cordelia: [0.2, GY, BZ - 13.6, 0] });
    shot([[0.3, GY + 1.22, BZ - 6.4], [0, GY + 0.97, BZ - 12]], true); music.cue('mystery');
  });
  await talk([
    [null, 'They had agreed not to tell a single grown-up. Grandma Rosalind had said not to go alone, and Wren wasn’t going alone. She was going with everybody.', { shot: [[0.3, GY + 1.22, BZ - 6.4], [0, GY + 0.97, BZ - 12]] }],
    [null, 'But when they reached the end of the third-floor corridor, somebody was already there.'],
    ['cordelia', 'You’re late. I’ve been standing here for an hour, and it is FREEZING.', { shot: [[-0.3, GY + 1.17, BZ - 11.6], [0.2, GY + 0.97, BZ - 13.6]] }],
    ['mibs', 'CORDELIA? What are you doing here?', { shot: [[0.85, GY + 1.12, BZ - 11.0], [0.75, GY + 0.97, BZ - 9.3]] }],
    ['cordelia', 'The same thing I’ve done every night since the Inking. Guarding this door.', { shot: [[-0.3, GY + 1.17, BZ - 11.6], [0.2, GY + 0.97, BZ - 13.6]] }],
    ['cordelia', 'The Thornes have watched it for three generations. My grandmother watched it for yours. She made me promise that if a girl with black ink ever came to Quillmoor, I would keep her safe.'],
    ['wren', 'At Quillball. When my quill was hexed. You swerved out of the way on purpose.', { shot: [[-0.1, GY + 1.12, BZ - 11.1], [0, GY + 0.97, BZ - 9.5]] }],
    ['cordelia', 'Obviously. I wasn’t going to win against someone who was falling off a broomstick. That would be embarrassing for me.', { shot: [[-0.3, GY + 1.17, BZ - 11.6], [0.2, GY + 0.97, BZ - 13.6]] }],
    ['ada', 'So all this time, you were on our side.', { shot: [[0.4, GY + 1.14, BZ - 11.2], [0.4, GY + 0.97, BZ - 8.6]] }],
    ['cordelia', 'I’m on the DOOR’S side. You just happen to be standing on it. Now hurry up and open it, before I change my mind.', { shot: [[-0.3, GY + 1.17, BZ - 11.6], [0.2, GY + 0.97, BZ - 13.6]] }],
  ]);
  // Cordelia steps aside; the door wakes and asks for its Keeper
  walkTo(cord, 1.0, BZ - 12.2, 0.9).then(() => turnTo(cord, face(cord, 0, BZ - 14.9), 0.4));
  walkTo(wren, 0, BZ - 12.6, 0.9); walkTo(theo, -0.7, BZ - 11.8, 0.9); walkTo(mibs, 0.45, BZ - 11.2, 0.9); await walkTo(ada, -0.2, BZ - 11.0, 0.9);
  FX.whisper(); FX.hum(); await tween(2.0, k => { room.door.seam.opacity = 0.5 + k * 0.4; room.door.light.intensity = 0.6 + k * 1.2; });
  await talk([
    ['door', '<i>...Keeper... you came back... and you brought your friends...</i>', { shot: DOORSH }],
    ['theo', 'I really, really wish it wouldn’t talk.', { shot: [[0.0, GY + 1.07, BZ - 13.6], [-0.7, GY + 0.97, BZ - 11.8]] }],
    ['door', '<i>...spell me open...</i>', { shot: DOORSH }],
  ]);
  await castSpell(6, 'Open the Silent Door!', {
    shot: [[0.6, GY + 1.6, BZ - 10.2], [0, GY + 1.5, BZ - 14.9]],
    onCast: (n, T, ok) => { if (!ok) return; FX.rumble(2.5); hole.visible = true; tween(2.4, k => { panel.position.y = 1.15 - k * 2.5; room.door.light.intensity = 1.8 + k * 4; room.door.seam.opacity = 0.9; }); },
    weak: m => `The door shivers, but stays shut. Try for <b>6</b> in a row!`,
  });
  await wait(2.2); panel.visible = false;
  await talk([
    [null, 'For the first time in fifty years, the Silent Door slid open. Behind it, a long stone staircase went down, and down, and down, into the dark.', { shot: DOORSH }],
    ['ada', 'An ' + B('undercroft') + '. A secret room under a building. I’ve always wanted to see one.', { shot: [[0.3, GY + 1.12, BZ - 12.3], [-0.2, GY + 0.97, BZ - 11.0]] }],
    ['cordelia', 'Then go on. Keepers first.', { shot: [[0.3, GY + 1.17, BZ - 13.6], [1.0, GY + 0.97, BZ - 12.2]] }],
  ]);
  save(1);
}

// ================================================================ 2. The riddle of two words (Theo's trial)
async function sceneRiddle() {
  const room = R.vault;
  await card('Beneath the Silent Door', 'The Riddle of Two Words', async () => {
    enter('vault'); clearPeople(); S.quill.visible = true; room.riddle.open(0); [0, 1, 2].forEach(i => room.riddle.lock(i, 0)); room.turtles.forEach(t => t.rise(0)); room.gate.open(0); [0, 1, 2].forEach(i => room.gate.plate(i, 0)); room.heart.light(1);
    exposure(1.1); standWren([0.3, 0, 8.4, Math.PI]);
    await setFriends({ theo: [-1.4, 0, 8.9, Math.PI - 0.25], ada: [-0.55, 0, 8.5, Math.PI - 0.1], mibs: [1.15, 0, 8.6, Math.PI + 0.1], cordelia: [1.95, 0, 9.1, Math.PI + 0.25] });
    shot('stairs', true); music.cue('mystery');
  });
  await talk([
    [null, 'The stairs went down for a very long time. At the bottom was a hall so old that the air tasted of dust and candle smoke, and blue flames burned in bowls that nobody had lit.', { shot: 'stairs' }],
    [null, 'At the end of the hall stood a round stone door, with words carved into it.', { shot: 'riddle' }],
    ['ada', '“Two words sound as one. Spell the one I mean, and I will let you pass.”', { shot: fs(ada, 1.3, 0.1) }],
    ['theo', 'Two words that sound the same? Like pear and pair? Like flower and flour? Those are HOMOPHONES. That’s... that’s my whole entire life!', { shot: fs(theo, 1.3, 0.25), face: ['theo', { surprised: 0.6 }] }],
    ['theo', 'Every spell I cast comes out as the wrong one. But this door wants the RIGHT one. So all we have to do is spell the one I always get wrong!'],
    ['mibs', 'Theo, that is the cleverest thing you have ever said.', { shot: fs(mibs, 1.3, -0.2) }],
    ['theo', 'I know! I’m as surprised as you are!', { shot: fs(theo, 1.3, 0.25) }],
  ]);
  CAST.theo.p.userData.A.face = null;
  const riddles = [
    ['knight', 'Riddle one: “A ____ in shining armour.”', 'Not the dark part of the day! This one starts with a silent <b>k</b>.', 'It’s spelled <b>knight</b>: k-n-i-g-h-t.', 'The first ring of runes lit up gold.'],
    ['flour', 'Riddle two: “A cup of ____ to bake the bread.”', 'Not the kind that grows in a garden. This one ends in <b>-our</b>, like <b>hour</b>.', 'It’s spelled <b>flour</b>: f-l-o-u-r.', 'The second ring lit up.'],
    ['whole', 'Riddle three: “Theo ate the ____ pie.”', 'Not a hole in the ground. This one starts with a silent <b>w</b>.', 'It’s spelled <b>whole</b>: w-h-o-l-e.', 'And the third.'],
  ];
  for (let i = 0; i < 3; i++) {
    const [w, label, h1, h2, said] = riddles[i];
    await ask(w, label, tries => tries < 2 ? h1 : h2, 'riddleClose');
    FX.lock(i); await tween(0.8, k => room.riddle.lock(i, k));
    await talk([[null, said, { shot: 'riddleClose' }], ...(i === 0 ? [['theo', 'YES! Silent letters! The sneakiest letters there are!', { shot: fs(theo, 1.3, 0.25) }]] : i === 1 ? [['theo', 'My dad bakes bread! I once spelled it the flower way on his birthday card. He got a bunch of daisies instead.', { shot: fs(theo, 1.3, 0.25) }]] : [])]);
  }
  FX.rumble(2.5); shot('riddle', false, 0.8);
  await tween(2.6, k => room.riddle.open(k));
  await talk([
    [null, 'The round door rolled down into the floor with a long, grinding groan.', { shot: 'riddle' }],
    ['theo', 'I have been getting homophones wrong my WHOLE life. And it turns out I was practising.', { shot: fs(theo, 1.3, 0.25), face: ['theo', { happy: 1 }] }],
    ['cordelia', 'That was genuinely ' + B('astounding') + '. Don’t tell anyone I said so.', { shot: fs(cord, 1.35, -0.25) }],
  ]);
  CAST.theo.p.userData.A.face = null; save(2);
}

// ================================================================ 3. The bridge of stone tortoises (Mibs) and the gate of rules (Ada)
function cross(p, x, z1, dur) { const z0 = p.position.z; p.rotation.y = Math.PI; if (p.userData.A) p.userData.A.speed = 0.8;
  return tween(dur, (k, raw) => { const z = z0 + (z1 - z0) * raw; p.position.set(x + Math.sin(raw * 14) * 0.08, (z < 1.05 && z > -9.05) ? 0.22 : 0, z); }).then(() => { if (p.userData.A) p.userData.A.speed = 0; }); }
async function sceneBridge() {
  const room = R.vault;
  await card('Deeper', 'The Bridge and the Rules', async () => {
    enter('vault'); clearPeople(); S.quill.visible = true; room.riddle.open(1); [0, 1, 2].forEach(i => room.riddle.lock(i, 1)); room.turtles.forEach(t => t.rise(0)); room.gate.open(0); [0, 1, 2].forEach(i => room.gate.plate(i, 0)); room.heart.light(1);
    exposure(1.1); standWren([0.1, 0, 2.5, Math.PI]);
    await setFriends({ theo: [-1.1, 0, 3.0, Math.PI + 0.2], mibs: [-0.6, 0, 2.0, Math.PI], ada: [0.8, 0, 3.3, Math.PI - 0.2], cordelia: [1.6, 0, 2.6, Math.PI - 0.4] });
    shot('chasm', true); music.cue('mystery');
  });
  await talk([
    [null, 'Past the riddle door, the floor simply stopped. A chasm cut the hall in two, so deep that the bottom was only a blue mist.', { shot: 'chasm' }],
    ['cordelia', 'There’s no bridge. Why is there never a bridge?', { shot: [[0.6, 1.22, 0.9], [1.6, 0.97, 2.6]] }],
    ['mibs', 'Wait. Look down there. Those rocks... they have HEADS.', { shot: [[0.3, 1.12, 1.0], [-0.6, 0.97, 2.0]] }],
    [null, 'Far below, five enormous stone tortoises lay curled in the mist, fast asleep. They looked as though they had been sleeping for a hundred years.', { shot: [[1.4, 1.4, 1.6], [0, -8.4, -4.0]] }],
    ['mibs', 'They’re bridge-keepers! I read about them! They only wake up for somebody who isn’t scared of them.', { shot: [[0.3, 1.12, 1.0], [-0.6, 0.97, 2.0]] }],
    ['theo', 'Well, that rules me out.', { shot: [[-1.6, 1.12, 1.4], [-1.1, 0.97, 3.0]] }],
    [null, 'But Mibs was already kneeling at the very edge of the chasm, as ' + B('spry') + ' as a squirrel.', { shot: [[1.6, 1.0, 0.8], [-0.6, 0.6, 1.2]], do: () => { walkTo(mibs, -0.5, 1.35, 0.8).then(() => turnTo(mibs, Math.PI, 0.3)); } }],
    ['mibs', 'Hello, big ones. Hello, beautiful old stone darlings. Nobody’s going to hurt you. Wren, give me words, nice ones, and I’ll sing them down.', { shot: [[0.6, 1.0, 0.2], [-0.5, 0.7, 1.35]] }],
  ]);
  let up = 0;
  await practice(5, 'Wake the stone tortoises', { onCorrect: () => { const t = room.turtles[up]; if (t) { FX.rise(up); tween(2.0, k => t.rise(k)); } up++; } }, 'bridge');
  await wait(1.6);
  await talk([
    [null, 'One after another, the tortoises opened glowing amber eyes, and rose up out of the mist, until their great stone shells made a bridge from one side to the other.', { shot: 'bridge' }],
    ['mibs', 'Thank you! Thank you! I love you! You’re the best tortoises in the world!', { shot: [[0.6, 1.0, 0.2], [-0.5, 0.7, 1.35]], face: ['mibs', { happy: 1 }] }],
    ['ada', 'Tortoise shells are quite stable. Statistically. I’m almost sure.', { shot: [[1.3, 1.12, 1.4], [0.8, 0.97, 3.3]] }],
  ]);
  CAST.mibs.p.userData.A.face = null;
  // across the shells, one at a time
  shot([[3.3, 2.7, 0.6], [-0.2, 0.3, -5.2]], false, 0.8); comma.userData.stay = true;
  cross(mibs, -0.1, -10.0, 5.0); await wait(0.9); cross(wren, 0.2, -10.4, 5.0); comma.visible = false; await wait(0.9); cross(ada, -0.3, -10.6, 5.0); await wait(0.9); cross(theo, 0.1, -10.2, 5.0); await wait(0.9); await cross(cord, 0.3, -10.8, 5.0);
  comma.position.set(0.6, 0.05, -10.2); comma.visible = true; comma.userData.stay = false;
  standWren([0.4, 0, -10.3, Math.PI]); mibs.position.set(-1.4, 0, -10.0); ada.position.set(-0.5, 0, -10.4); theo.position.set(1.3, 0, -10.0); cord.position.set(2.0, 0, -9.6); [mibs, ada, theo, cord].forEach(p => p.rotation.y = Math.PI);
  await talk([
    [null, 'On the far side, a brass gate blocked the way. Above it hung three brass plates, each one engraved with a rule.', { shot: 'gate' }],
    ['ada', 'Rules. Oh, finally. Something sensible.', { shot: fs(ada, 1.3, 0.1), face: ['ada', { happy: 0.7 }] }],
    ['ada', 'These are spelling rules, Wren. The oldest ones there are. Spell a word that follows each rule, and the gate should open. You spell. I’ll explain.'],
  ]);
  CAST.ada.p.userData.A.face = null;
  const rules = [
    ['ceiling', 'Rule one, “I before E, except after C”: the top of a room', 'After a <b>c</b>, it’s <b>e</b> before <b>i</b>: c-e-i...', 'It’s spelled <b>ceiling</b>: c-e-i-l-i-n-g.', 'Ceiling. C, then E, then I. Rule the first, obeyed.'],
    ['running', 'Rule two, “Double before -ING”: to run, right now', 'A short word like <b>run</b> doubles its last letter: run → runn + ing.', 'It’s spelled <b>running</b>: r-u-n-n-i-n-g.', 'Running. Two Ns, because run is short and sweet. Rule the second.'],
    ['berries', 'Rule three, “Y turns to I, add -ES”: more than one berry', 'Take off the <b>y</b>, put in an <b>i</b>, then add <b>es</b>.', 'It’s spelled <b>berries</b>: b-e-r-r-i-e-s.', 'Berries. Goodbye, Y. Hello, I-E-S. Rule the third!'],
  ];
  for (let i = 0; i < 3; i++) {
    const [w, label, h1, h2, said] = rules[i];
    await ask(w, label, tries => tries < 2 ? h1 : h2, 'plates');
    FX.lock(i); await tween(0.8, k => room.gate.plate(i, k));
    await talk([['ada', said, { shot: fs(ada, 1.3, 0.1) }]]);
  }
  FX.rumble(2.0); shot('gate', false, 0.8); await tween(2.4, k => room.gate.open(k));
  await talk([
    [null, 'The brass gate rattled up into the ceiling.', { shot: 'gate' }],
    ['ada', 'I have waited my whole life to say this. Rules... are... MAGIC.', { shot: fs(ada, 1.3, 0.1), face: ['ada', { happy: 1 }] }],
    ['cordelia', 'You are all extremely strange. Keep moving.', { shot: fs(cord, 1.35, -0.25) }],
  ]);
  CAST.ada.p.userData.A.face = null; save(3);
}

// ================================================================ 4. The Heart of Light
async function sceneHeart() {
  const room = R.vault, H = room.heart, HC = H.HC;
  let ash, un;
  await card('The Heart of Light', 'The First Word', async () => {
    enter('vault'); clearPeople(); S.quill.visible = true; room.riddle.open(1); room.turtles.forEach(t => t.rise(1)); room.gate.open(1); [0, 1, 2].forEach(i => room.gate.plate(i, 1)); H.light(1);
    exposure(1.1); standWren([0.1, 0, -15.4, Math.PI]);
    await setFriends({ theo: [-1.0, 0, -14.8, Math.PI + 0.2], mibs: [1.0, 0, -15.0, Math.PI - 0.2], ada: [-0.5, 0, -14.2, Math.PI], cordelia: [0.7, 0, -14.0, Math.PI] });
    shot('heart', true); music.cue('mystery');
  });
  FX.hum();
  walkTo(wren, 0.2, -19.4, 0.8); walkTo(theo, -1.5, -19.0, 0.8); walkTo(mibs, 1.05, -19.3, 0.8); walkTo(ada, -0.65, -19.3, 0.8); const walked = walkTo(cord, 1.9, -19.0, 0.8).then(() => [wren, theo, mibs, ada, cord].forEach(p => turnTo(p, face(p, 0, -24), 0.4)));
  await talk([
    [null, 'Beyond the gate was a round room as big as the Hall of Echoes, with a dome painted all over with silver words.', { shot: 'wide' }],
    [null, 'And in the very middle, floating above a stone pedestal, was a ball of light so warm and golden that it made everybody want to smile. Around it, very slowly, turned one word.', { shot: 'orb' }],
  ]);
  await walked; await wait(0.5);
  await talk([
    ['cordelia', 'Light. The first of the Eight First Words. My grandmother said it was ' + B('hermetically') + ' sealed down here. Nobody gets in without a Keeper.', { shot: fs(cord, 1.35, -0.25) }],
    ['wren', 'It’s so beautiful. It feels like... like the morning.', { shot: fs(wren, 1.3, -0.15), do: () => turnTo(wren, Math.PI, 0.3) }],
  ]);
  // clapping from the dark: Professor Ashgrove
  FX.clap();
  ash = await grown('ashgrove', [-5.4, 0, -25.6, 0.9]);
  walkTo(ash, -3.2, -23.0, 0.8).then(() => turnTo(ash, face(ash, 0.1, -19.4), 0.4));
  await talk([
    [null, 'Somebody was clapping. Slowly. From behind one of the pillars.', { shot: [[-0.6, 1.7, -19.0], [-3.6, 1.6, -23.8]] }],
    ['ashgrove', 'Bravo. Oh, bravo. Riddles, bridges, rules. Three locks I could never have opened, because I am not a Keeper.', { shot: [[-1.8, 1.62, -21.0], [-3.2, 1.52, -23.0]] }],
    ['ashgrove', 'So I let you open them for me. Thank you, Wren. Truly. You were wonderful.'],
    ['wren', 'Professor Ashgrove? But you’re... you’re the nice one.', { shot: [[-0.9, 1.12, -20.6], [0.2, 0.97, -19.4]], do: () => turnTo(wren, face(wren, -3.2, -23.0), 0.4) }],
    ['ashgrove', 'Everybody likes the friendly new teacher. Nobody ever looks twice at him. Who loosed the book golem? Who hexed your quill? Who crossed out the staircase? Guilty, guilty, and guilty.', { shot: [[-1.8, 1.62, -21.0], [-3.2, 1.52, -23.0]] }],
    ['ada', 'You’re ' + B('deceitful') + '. That’s what you are.', { shot: [[-1.6, 1.12, -20.6], [-0.65, 0.97, -19.3]], do: () => turnTo(ada, face(ada, -3.2, -23.0), 0.4) }],
    ['ashgrove', 'I’m useful. To someone much, much hungrier than me. And he has waited fifty years for his supper.', { shot: [[-1.8, 1.62, -21.0], [-3.2, 1.52, -23.0]] }],
  ]);
  [theo, mibs, cord].forEach(p => turnTo(p, face(p, -3.2, -23.0), 0.5));
  // the Unspeller rises out of the scrap in Ashgrove's hand
  const scrap = wordSprite('L', '#ff3a2a', 0.3); scrap.position.set(-3.1, 1.3, -22.7); scrap.material.depthTest = false; thing(scrap);
  await talk([[null, 'He held up a torn scrap of paper with one crossed-out letter on it. Wren had seen it before, on the night of the golem.', { shot: [[-2.2, 1.22, -21.4], [-3.1, 0.97, -22.7]] }]]);
  un = makeUnspeller(V3(-4.8, 0, -27.0)); un.rotation.y = 0.6; FX.storm(); music.cue('unspeller', { fade: 1.5 });
  tween(1.0, k => { scrap.position.y = 1.3 + k * 2.2; scrap.material.opacity = 1 - k; }).then(() => scrap.removeFromParent());
  shot([[2.6, 2.0, -16.6], [-4.2, 3.6, -26.0]], false, 0.7);
  await tween(3.0, k => { un.k = k; exposure(1.1 - k * 0.25); });
  await talk([
    [null, 'The letter tore itself free and spun into the air. Then another letter joined it, and another, and a hundred more, all crossed out, all whirling, until a tall shape stood in the storm with a hollow where its face should be.', { shot: [[2.6, 2.0, -16.6], [-4.2, 3.6, -26.0]] }],
    ['unspeller', 'LIGHT. AT LAST. I HAVE BEEN SO VERY HUNGRY.', { shot: [[-1.4, 1.5, -20.2], [-4.6, 5.0, -26.6]] }],
    [null, 'The voice was not loud. It was worse than loud. It sounded like every word you have ever forgotten, all whispering at once. It was utterly ' + B('malevolent') + '.'],
    ['unspeller', 'I will cross it out, little Keeper, like I crossed out your staircase and your teacher’s name. I will ' + B('eradicate') + ' it. And then there will be no more morning. Not anywhere. Not ever.'],
  ]);
  // the Unspeller starts to cross out the First Word
  const strike = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0 })); strike.position.set(HC.x, 2.62, HC.z + 0.95); strike.rotation.z = 0.12; thing(strike);
  FX.scratch(); shot('orb', false, 1.0);
  tween(3.5, k => { strike.material.opacity = k; strike.scale.x = 0.1 + k * 0.9; H.light(1 - k * 0.8); exposure(0.85 - k * 0.15); });
  await talk([
    [null, 'A long red line began to creep across the word. And as it did, the golden light began to go out.', { shot: 'orb' }],
    ['wren', 'No. No, no, no...', { shot: fs(wren, 1.3, -0.15), face: ['wren', { sad: 0.6 }] }],
    [null, 'Wren raised Grandma’s quill. Her hand was shaking. She was only eight, and the storm was so big, and so hungry, and she was so small.'],
    [null, 'And then she remembered what Grandma had said in the forest. <i>Don’t you dare do it alone.</i>'],
  ]);
  wren.userData.A.face = null;
  // her friends step up beside her
  walkTo(theo, -0.9, -19.0, 1.0); walkTo(ada, -0.3, -18.7, 1.0); walkTo(mibs, 0.95, -19.0, 1.0); await walkTo(cord, 1.6, -18.8, 1.0);
  [wren, theo, mibs, ada, cord].forEach(p => turnTo(p, face(p, -3.0, -25.5), 0.4)); await wait(0.5);
  await talk([
    ['theo', 'We’re right here, Wren. I’m terrified. But I’m right here.', { shot: fs(theo, 1.6, -0.3) }],
    ['mibs', 'Nobody eats MY friend’s word.', { shot: fs(mibs, 1.6, -0.45) }],
    ['ada', 'Ten words in a row has never been done by a first-year. I checked. So let’s be the first.', { shot: fs(ada, 1.9, 0.0) }],
    ['cordelia', 'Your ' + B('obstinacy') + ' is the most annoying thing about you, Ashby. Use it.', { shot: fs(cord, 1.7, -0.2) }],
    [null, 'Four hands came to rest on Wren’s shoulders. And her hand stopped shaking.', { shot: [[1.0, 1.75, -16.8], [0.2, 1.2, -19.4]] }],
  ]);
  // the Legendary spell
  let won = false;
  await castSpell(10, 'Keep the Light!', {
    shot: [[2.2, 1.8, -15.8], [-1.2, 2.4, -24.0]],
    onCast: (n, T, ok) => { if (ok && !won) { won = true; un.blast(); FX.shatter(); tween(2.5, k => { strike.material.opacity = 1 - k; H.light(0.2 + k * 0.8); exposure(0.7 + k * 0.45); }); }
      else if (!ok) tween(1.2, k => H.light(0.2 + Math.sin(k * Math.PI) * 0.3)); },
    weak: m => `The storm staggers back, but it’s still hungry. You need a <b>Legendary</b> spell: <b>10</b> words in a row!`,
  });
  music.cue('theme', { fade: 2 }); await wait(1.4);
  // the shadow escapes with the map
  const shadow = new THREE.Group(); shadow.position.set(-4.6, 1.7, -26.6); thing(shadow);
  const shAura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#a01810', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); shAura.scale.set(2.2, 2.8, 1); shadow.add(shAura);
  const shBody = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(4,0,8,1)', 'rgba(10,0,14,0.85)'), transparent: true, depthWrite: false })); shBody.scale.set(1.3, 2.0, 1); shadow.add(shBody);
  const shEyes = [-1, 1].map(k => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff2a1a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); e.scale.setScalar(0.16); e.position.set(k * 0.12, 0.45, 0.1); shadow.add(e); return e; });
  shadow.fade = k => { shAura.material.opacity = 0.55 * k; shBody.material.opacity = k; shEyes.forEach(e => e.material.opacity = k); };
  const map = mapScrap(); map.scale.setScalar(1.3); map.position.set(-4.0, 1.5, -26.0); map.rotation.y = 0.5; thing(map);
  await talk([
    [null, 'The storm burst apart into a thousand crossed-out letters, and the letters burned away to nothing in the golden light.', { shot: 'wide' }],
    [null, 'The red line was gone. The First Word shone brighter than ever, and the dome blazed with silver, like a ' + B('prism') + ' in the sun.', { shot: 'orb' }],
    [null, 'But something small and dark slipped out of the last of the storm. A shadow. And in its hand, it held a scrap of old paper.', { shot: [[-2.1, 1.7, -22.0], [-4.2, 1.7, -26.2]] }],
  ]);
  shot([[-2.3, 1.6, -22.6], [-4.0, 1.6, -26.0]], false, 1.2);
  await wait(1.2);
  await talk([
    ['ada', 'That’s a map. Look, eight doors. And one of them has a line through it. That’s THIS one.', { shot: [[-2.3, 1.6, -22.6], [-4.0, 1.6, -26.0]] }],
    ['cordelia', 'Seven more doors. Seven more words. It isn’t over. It’s only just started.'],
  ]);
  FX.whisper();
  await tween(2.4, (k, raw) => { shadow.position.set(-4.4 - raw * 2, 1.6 + raw * 6, -26.4 - raw * 3); map.position.set(-4.0 - raw * 2, 1.6 + raw * 6, -26.0 - raw * 3); map.rotation.z = raw * 3; shadow.fade(1 - raw * raw); });
  shadow.visible = false; map.visible = false;
  // the grown-ups arrive; Ashgrove is bound in the words Wren spelled
  const ribbons = []; for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.9 })); r.position.set(ash.position.x, 0.6 + k * 0.4, ash.position.z); r.rotation.x = Math.PI / 2; thing(r); ribbons.push(r); }
  S.extra.add((dt, t) => ribbons.forEach((r, i) => { r.rotation.z = t * (1 + i * 0.3); }));
  const ngale = await grown('nightingale', [0.6, 0, -14.4, Math.PI]); const vale = await grown('vale', [-0.4, 0, -14.0, Math.PI]);
  walkTo(ngale, -1.6, -21.4, 1.2).then(() => turnTo(ngale, face(ngale, ash.position.x, ash.position.z), 0.4)); await walkTo(vale, -0.2, -17.6, 0.9); turnTo(vale, face(vale, wren.position.x, wren.position.z), 0.4);
  turnTo(wren, face(wren, -0.2, -17.6), 0.5);
  await talk([
    [null, 'Ribbons of golden letters had wound themselves round and round Professor Ashgrove, and he could not move an inch.', { shot: [[-1.4, 1.22, -21.2], [ash.position.x, 0.97, ash.position.z]] }],
    ['nightingale', 'Rowan Ashgrove. I have been watching you since the Night of Lanterns. I only wish I had been quicker.', { shot: [[-2.5, 1.5, -20.5], [-1.6, 1.38, -21.4]] }],
    ['mibs', 'Professor Nightingale was on our side the WHOLE time?', { shot: fs(mibs, 1.6, -0.45) }],
    ['vale', 'Professor Nightingale is always on the side of her students. She simply prefers that they do not know it.', { shot: [[0.25, 1.5, -19.0], [-0.2, 1.38, -17.6]] }],
    ['vale', 'Wren Ashby. A Legendary spell, in your very first year. Your grandmother would be very proud of you. I certainly am.'],
    ['wren', 'It wasn’t just me. It was all of us.', { shot: fs(wren, 1.4, 0.2) }],
    ['vale', 'Yes. That is exactly why it worked.', { shot: [[0.25, 1.5, -19.0], [-0.2, 1.38, -17.6]] }],
    ['vale', 'The shadow has its map, and there are seven more doors. But that is a story for another year. For now, my dears, it is very late, and you all need a bath.'],
  ]);
  await wait(1.0); save(4);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 8</div><h2>Next: The Inks Cup</h2>
    <p>A feast, a secret about black ink, and the train home. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ending">Begin the Ending</a><a class="btn ghost" href="#hall">Visit the Hall of Echoes</a><button class="btn ghost" id="again">Play Chapter 8 again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
{ const room = R.stairhall; enter('stairhall'); S.quill.visible = true; standWren([0, room.GY, room.BZ - 9.6, Math.PI]); shot([[0.3, room.GY + 1.5, room.BZ - 6.4], [0, room.GY + 1.3, room.BZ - 12]], true); }
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(3, +jump)); // ?scene=0..3 for testing
music.cue('theme');
const RUN = [sceneDoor, sceneRiddle, sceneBridge, sceneHeart];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 4 ? 'Continue Chapter 8' : 'Begin Chapter 8';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 4 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C8 = { E, R, S, RUN, play };
