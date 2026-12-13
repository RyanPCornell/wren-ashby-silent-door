// Chapter 5: Quillball.
// The first snow, and Wren's first real match: Starlight against Ember, high over the pitch. Halfway through,
// someone hexes her quill. Nightingale was staring and muttering, Cordelia was flying very close, and kind
// Professor Ashgrove had his eyes shut, "worrying". That night, a letter goes missing from the common-room door.
// Bee words in the dialogue are wrapped in <b class="bee"> so they show in their own colour.
import { seatOn } from './seat.js?v=24';
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeStory, V3, wait } from './story.js?v=33';
import { buildRooms5 } from './rooms5.js?v=10';
import { makeToad, makeInkpup } from './creatures.js?v=2';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch5';
const B = w => `<b class="bee">${w}</b>`;   // a bee word, bold and coloured
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 5: <i>Quillball</i></p>
  <p>The first snow, a match high over the pitch, and a quill that suddenly will not do as it is told.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch4">Back to Chapter 4</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const css = document.createElement('style');
css.textContent = `
  #score { position: fixed; left: 50%; top: max(16px, env(safe-area-inset-top)); transform: translateX(-50%); z-index: 6; display: none; gap: 18px; align-items: center;
    font: 700 17px 'Cinzel', serif; letter-spacing: .1em; color: var(--parch); background: rgba(20,14,36,.82); border: 1px solid rgba(232,196,106,.5); border-radius: 14px; padding: 8px 20px; }
  #score.show { display: flex; } #score .n { font-size: 24px; min-width: 22px; text-align: center; color: #fff; transition: transform .3s; } #score .n.pop { transform: scale(1.5); }
  #score .st { color: #c8b0ff; } #score .em { color: #ffb070; } #score small { font: italic 13px Georgia, serif; letter-spacing: 0; opacity: .75; }
  body.talking #score { opacity: .8; }`;
document.head.appendChild(css);
const scoreBox = document.createElement('div'); scoreBox.id = 'score';
scoreBox.innerHTML = `<span class="st">STARLIGHT</span><span class="n" id="sS">0</span><small>first to two</small><span class="n" id="sE">0</span><span class="em">EMBER</span>`;
document.body.appendChild(scoreBox);
const SC = { s: 0, e: 0 };
function score(show, side) { scoreBox.classList.toggle('show', show); if (side) { SC[side]++; const el = $(side === 's' ? 'sS' : 'sE'); el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 400); } $('sS').textContent = SC.s; $('sE').textContent = SC.e; }

const E = makeEngine($('c'));
$('loading').textContent = 'Sweeping the snow off the pitch...';
const R = buildRooms5();
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], reginald: ['Sir Reginald', '#c8d870'], cordelia: ['Cordelia', '#ffb070'],
  wexley: ['Coach Wexley', '#ffd27a'], quibble: ['Professor Quibble', '#c8e0ff'], ashgrove: ['Professor Ashgrove', '#f0c890'], nightingale: ['Professor Nightingale', '#b8b8c8'],
  comma: ['Comma', '#b8a8ff'], crowd: ['The crowd', '#e8dcc0'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, shot, person, clearPeople, walkTo, turnTo, tween, castSpell, practice, ask, cam } = S;
E.bloom.threshold = 0.95;
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; wren.rotation.set(0, 0, 0); E.scene.fog = null; flyers.clear(); });

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500, sweep) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(hz, a.currentTime + t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + t0 + dur);
  const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  whoosh(d = 1.2) { hiss(0, d, 0.12, 400, 2400); },
  whistle() { tone(2200, 0, 0.18, 'sine', 0.06, 2600); tone(2400, 0.22, 0.5, 'sine', 0.06, 2300); },
  cheer(k = 1) { for (let i = 0; i < 4; i++) hiss(i * 0.25, 1.6, 0.05 * k, 900 + i * 300); },
  groan() { hiss(0, 1.2, 0.05, 500, 250); },
  zap() { hiss(0, 0.5, 0.14, 5000, 800); tone(1200, 0, 0.4, 'square', 0.03, 200); },
  hex() { tone(200, 0, 0.9, 'sawtooth', 0.05, 90); tone(207, 0.05, 0.9, 'sawtooth', 0.04, 95); hiss(0, 0.8, 0.08, 900, 200); },
  goal() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.6, 'triangle', 0.06)); },
  tink() { tone(2400, 0, 0.3, 'triangle', 0.05); tone(3600, 0.04, 0.25, 'sine', 0.03); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- little helpers
const INK_OF = { theo: 'starlight', mibs: 'starlight', ada: 'starlight', cordelia: 'ember' };
async function kid(id, spot, sit = false) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry, sit, null, INK_OF[id] ? { ink: INK_OF[id] } : {}); if (sit) sitAt(p, spot); CAST[id] = { p }; return p; }
async function grown(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry); CAST[id] = { p }; return p; }
function standWren([x, y, z, ry]) { wren.position.set(x, y, z); wren.rotation.y = ry; wren.userData.A.sit = 0; }
const sitAt = (p, [x, , z, ry]) => seatOn(p, x, z, 0.5, ry);   // armchairs and sofa
function seatWren(spot) { sitAt(wren, spot); }
function toadOn(theo) { const t = makeToad(); t.scale.setScalar(0.9); const ry = theo.rotation.y; theo.rotation.y = 0; theo.updateMatrixWorld(true); theo.userData.attach('head', t, V3(0, 0.24, 0)); theo.rotation.y = ry; S.tickers.add(t.tick); S.people.push(t); CAST.reginald = { p: t }; return t; }
function thing(obj, parent) { (parent || S.room.g).add(obj); S.people.push(obj); if (obj.tick) S.tickers.add(obj.tick); return obj; }
function worldPos(o) { const v = new THREE.Vector3(); o.getWorldPosition(v); return v; }
const headMark = new THREE.Object3D(); headMark.position.y = 1.0; wren.add(headMark);
function followWren(off = [0.9, 0.35, -2.4], rate = 1.2) { cam.follow = headMark; cam.followOff.set(...off); cam.rate = rate; cam.yaw = cam.pitch = 0; }
const puffTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(220,200,255,0.5)');
function puff(pos, col = '#c8a8ff', n = 10, size = 0.35) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); E.scene.add(s);
    const v = V3((Math.random() - 0.5) * 1.2, Math.random() * 0.9, (Math.random() - 0.5) * 1.2);
    tween(0.9 + Math.random() * 0.4, (k2, raw) => { s.position.addScaledVector(v, 0.016); const sc = size * (0.4 + raw * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - raw; }).then(() => { E.scene.remove(s); s.material.dispose(); });
  }
}
// Comma trots after Wren wherever she goes
let comma = null; const follow = dt => {
  if (!comma || !comma.visible || !comma.parent || wren.userData.A.sit) return;
  const back = V3(wren.position.x - Math.sin(wren.rotation.y) * 0.55 + Math.cos(wren.rotation.y) * 0.3, 0.05, wren.position.z - Math.cos(wren.rotation.y) * 0.55 - Math.sin(wren.rotation.y) * 0.3);
  const d = back.clone().sub(comma.position); d.y = 0; const L = d.length();
  if (L > 0.12) { d.normalize(); comma.position.addScaledVector(d, Math.min(L, (L > 1.2 ? 2.6 : 1.4) * dt)); comma.rotation.y = Math.atan2(d.x, d.z); comma.userData.S.mode = 'walk'; } else comma.userData.S.mode = 'idle';
};
S.extra.add(follow);
function makeComma() { const c = makeInkpup('#1c1430'); c.scale.setScalar(0.85); const st = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(0, 0.36, 0.2); st.rotation.x = -0.6; c.add(st); return c; }
function bringComma(at) { comma = makeComma(); comma.position.set(...at); thing(comma); CAST.comma = { p: comma }; }

// ---------------------------------------------------------------- flying (as in Quillcraft)
const flyers = new Set();
S.extra.add((dt, t) => flyers.forEach(f => f(dt, t)));
function flyAlong(q, pts, dur, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), up = V3(0, 1, 0);
  return new Promise(res => { let t = 0, lastTan = curve.getTangent(0);
    const f = dt => { t += dt; const k = Math.min(1, t / dur), e = o.ease ? k * k * (3 - 2 * k) : k, p = curve.getPoint(e), tan = curve.getTangent(Math.min(0.999, e));
      q.position.copy(p); const m = new THREE.Matrix4().lookAt(p.clone().sub(tan), p, up); q.quaternion.setFromRotationMatrix(m);
      const turn = lastTan.clone().cross(tan).y; q.rotateZ(THREE.MathUtils.clamp(turn * 60, -0.6, 0.6)); lastTan = tan;
      if (k >= 1) { flyers.delete(f); res(); } };
    flyers.add(f); });
}
const here = q => [q.position.x, q.position.y, q.position.z];
// after a climb, ease the quill back to level flight (keep its heading)
function level(q, dur = 0.6) { const e = new THREE.Euler().setFromQuaternion(q.quaternion, 'YXZ'), q0 = q.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, e.y, 0, 'YXZ')); return tween(dur, k => { q.quaternion.slerpQuaternions(q0, q1, k); }); }
function mount(p, q) { q.add(p); p.position.set(0, -0.12, 0.25); p.rotation.set(0, Math.PI, 0); p.userData.A.sit = 1; }
function dismount(p, at) { p.removeFromParent(); S.room.g.add(p); p.position.set(at[0], 0, at[2]); p.rotation.set(0, at[3] || 0, 0); p.userData.A.sit = 0; }
// a hovering loop (wobble 0 = calm, 1 = Ch3 wobbly, 2+ = hexed and bucking)
function hoverer(q, c, r = 1.6, aim = null) {
  const H = { on: true, wob: 0.15, c: c.clone(), r, aim };
  const f = (dt, t) => { if (!H.on) return; const a = t * 1.1, w = H.wob;
    q.position.set(H.c.x + Math.cos(a) * H.r, H.c.y + Math.sin(t * 5) * 0.12 * (1 + w) + (w > 1.2 ? Math.sin(t * 13) * 0.4 * (w - 1) : 0), H.c.z + Math.sin(a) * H.r * 0.6);
    const eye = H.aim ? q.position.clone().sub(H.aim.clone().sub(q.position).setY(0).normalize()) : q.position.clone().add(V3(Math.sin(a), 0, -Math.cos(a) * 0.6));
    const m = new THREE.Matrix4().lookAt(eye, q.position, V3(0, 1, 0)); q.quaternion.setFromRotationMatrix(m);
    q.rotateZ(Math.sin(t * 7) * 0.3 * w + (w > 1.2 ? Math.sin(t * 2.3) * 1.2 * (w - 1) : 0)); q.rotateX(Math.sin(t * 4.3) * 0.2 * w); };
  flyers.add(f); H.stop = () => { H.on = false; flyers.delete(f); }; return H;
}

// ---------------------------------------------------------------- the Inkling (the match ball): a glowing ink-blue sphere with a written spiral
function makeInkling() {
  const g = new THREE.Group();
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#1a2a6a'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#bfe4ff'; x.lineWidth = 3; x.font = 'italic 22px Georgia'; x.fillStyle = '#d8f0ff';
  for (let k = 0; k < 4; k++) x.fillText('abcdefghijklmnopqrstuvwxyz'.slice(k * 5, k * 5 + 12), 6 + k * 18, 30 + k * 28);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), new THREE.MeshStandardMaterial({ map: tex, emissive: 0x5aa8ff, emissiveMap: tex, emissiveIntensity: 1.2, roughness: 0.3 }));
  g.add(ball);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glowSprite('rgba(200,235,255,1)', 'rgba(90,160,255,0.45)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(0.75, 0.75, 1); g.add(halo);
  g.tick = (dt, t) => { ball.rotation.y += dt * 2; ball.rotation.x += dt * 0.7; halo.material.opacity = 0.7 + Math.sin(t * 6) * 0.2; };
  return g;
}
let ball = null;
function holdBall(q) { q.attach(ball); ball.position.set(0, 0.25, -1.0); }   // at the nib
function throwBall(to, dur = 1.0, arc = 1.2) {
  const from = worldPos(ball); S.room.g.attach(ball); const T = V3(...to);
  return tween(dur, (k, raw) => { ball.position.lerpVectors(from, T, raw); ball.position.y += Math.sin(raw * Math.PI) * arc; });
}
const STAR_HOOP = [0, 10.7, -20], EMBER_HOOP = [0, 10.7, 20];
function lightHoop(i, col) { const m = R.pitch.hoops[i].material; m.emissive.set(col); tween(0.6, k => { m.emissiveIntensity = k * 1.6; }); }
async function goal(hoopIdx, side, col) {
  const h = R.pitch.hoops[hoopIdx], p = h.position.clone(); FX.goal(); score(true, side); puff(p, col, 22, 0.9);
  const m = h.material, e0 = m.emissive.clone(), i0 = m.emissiveIntensity; m.emissive.set(col); m.emissiveIntensity = 3;
  R.pitch.cheer.k = 1; FX.cheer(1.4);
  tween(2.4, k => { m.emissiveIntensity = 3 - k * (3 - i0); }).then(() => { m.emissive.copy(e0); });
  setTimeout(() => { R.pitch.cheer.k = 0.35; }, 3200);
}

let theo, mibs, ada, cord, wex, quib, ash, ngale;
// layout used by the first two scenes
async function pitchCast(withFriendsOnGround) {
  const room = R.pitch;
  standWren(room.spots.wren);
  cord = await kid('cordelia', room.spots.cordelia);
  const fs = withFriendsOnGround ? room.spots : { theo: [-16.1, 1.2, 0.2, Math.PI / 2], mibs: [-16.1, 1.2, 1.0, Math.PI / 2], ada: [-16.1, 1.2, 1.8, Math.PI / 2] };
  theo = await kid('theo', fs.theo); mibs = await kid('mibs', fs.mibs); ada = await kid('ada', fs.ada); toadOn(theo);
  wex = await grown('wexley', room.spots.wexley); quib = await grown('quibble', room.spots.quibble);
  ash = await grown('ashgrove', room.spots.ashgrove); ngale = await grown('nightingale', room.spots.nightingale);
  ball = makeInkling(); ball.position.set(0, 0.35, 0.4); thing(ball);
  R.pitch.quills.forEach((q, i) => { q.position.set(-1.2 + i * 2.4, 0.62, 3.2); q.rotation.set(0, 0, 0); });
  R.pitch.hoops.forEach(h => { h.material.emissive.set('#000000'); h.material.emissiveIntensity = 0; });
}

// ================================================================ 1. The morning of the match
async function sceneMorning() {
  const room = R.pitch;
  await card('The First Snow', 'Quillball: Starlight against Ember', async () => {
    enter('pitch'); clearPeople(); S.quill.visible = true; SC.s = SC.e = 0;
    await pitchCast(true); bringComma([-1.5, 0.05, 5.5]);
    shot('open', true); music.cue('journey'); room.cheer.k = 0.35;
  });
  await talk([
    [null, 'It snowed in the night. By morning the whole of Quillmoor was white, and the Quillball pitch looked like an enormous iced cake with hoops on it.', { shot: 'open' }],
    [null, 'The whole school was in the stands, stamping their feet to keep warm. Starlight purple on one side. Ember orange on the other.', { shot: 'stands' }],
    ['theo', 'I can’t feel my nose. Reginald, is my nose still there? Just nod.', { shot: 'friends' }],
    ['reginald', 'Rrribbit.'],
    ['ada', 'The ' + B('visibility') + ' is terrible. The rule book says matches can be called off in ' + B('inclement') + ' weather.'],
    ['mibs', 'It’s not inclement, Ada. It’s BEAUTIFUL.'],
    ['wexley', 'ASHBY! Over here!', { shot: 'wexley', do: () => FX.whistle() }],
    ['wexley', 'Hollis is in the hospital wing with a sneezing hex. Every time he sneezes, he turns into a teapot. You’re flying for Starlight today.'],
    ['wren', 'Me? I’ve only flown once! And I landed in a haystack!', { shot: 'wren', face: ['wren', { surprised: 0.7 }] }],
    ['wexley', 'You landed. That’s half of flying. Here are the rules, so listen.', { shot: 'wexley' }],
    ['wexley', 'One Inkling. Two fliers. Catch the Inkling, spell, and send it through the other side’s hoops. First to two goals wins.'],
    ['cordelia', 'Don’t look so ' + B('downcast') + ', Ashby. Losing to me is nothing to be ashamed of. Everybody does it.', { shot: 'cordelia' }],
    ['wren', 'I haven’t lost yet.', { shot: 'wren', face: ['wren', { angry: 0.25 }] }],
    ['cordelia', 'Yet.', { shot: 'cordelia' }],
  ]);
  wren.userData.A.face = null;
  await talk([
    ['quibble', 'GOOOOD MORNING, QUILLMOOR! Welcome to an ' + B('astounding') + ' morning of Quillball! I am your commentator, and I have had three cups of tea!', { shot: 'quibble' }],
    [null, 'Up in the teachers’ box sat Professor Nightingale, wrapped in black. She was not cheering. She was watching Wren.', { shot: 'teachers' }],
    [null, 'Next to her, Professor Ashgrove was cheering for both teams at once, so that nobody would feel left out. He waved at Wren with both arms.', { do: () => { ash.userData.A.gesture = 'wave2'; ash.userData.A.face = { happy: 1 }; } }],
    ['wexley', 'Warm up, Ashby. See those three hoops at the far end? Each good word you spell lights one up.', { shot: 'wexley', do: () => { ash.userData.A.gesture = null; ash.userData.A.face = null; } }],
  ]);
  await practice(3, 'Light the Starlight hoops', { onCorrect: n => { lightHoop(n - 1, '#b48cff'); FX.chime(620 + n * 90); } }, 'hoops');
  await wait(1.0);
  await talk([
    [null, 'One, two, three. The hoops at the far end lit up violet, and the Starlight stand went wild.', { shot: 'hoops' }],
    ['wexley', 'Lovely. Right. Fliers, mount up!', { shot: 'wexley', do: () => FX.whistle() }],
  ]);
  save(1);
}

// ================================================================ 2. The match
async function sceneMatch() {
  const room = R.pitch, [wq, cq] = room.quills;
  await card('A Minute Later', 'The Match', async () => {
    enter('pitch'); clearPeople(); S.quill.visible = true; SC.s = SC.e = 0;
    await pitchCast(false); [0, 1, 2].forEach(i => lightHoop(i, '#b48cff'));
    shot('line', true); room.cheer.k = 0.35; score(true);
  });
  // up on the quills
  await walkTo(wren, -1.2, 3.85, 0.9); await walkTo(cord, 1.2, 3.85, 0.9);
  mount(wren, wq); mount(cord, cq); await wait(0.3);
  await talk([
    ['wren', 'Gently. Gently. I can do gently.', { shot: [[-0.2, 1.3, 5.4], [-1.2, 1.0, 3.4]], face: ['wren', { surprised: 0.3 }] }],
    ['quibble', 'And the Inkling goes up...', { shot: 'wide' }],
  ]);
  wren.userData.A.face = null;
  FX.whistle(); music.cue('match');
  ball.position.set(0, 0.6, 0.4); tween(1.4, (k, raw) => { ball.position.set(0, 0.6 + raw * 8.4, 0.4 - raw * 2.4); });
  FX.whoosh(1.4); shot([[-5, 2.5, 12], [0, 7, -2]], false, 1.2);
  // Cordelia is quicker off the ground
  flyAlong(wq, [[-1.2, 0.62, 3.2], [-1.2, 2, 1.8], [-2.4, 6, 0.4], [-2.0, 8.4, -0.6]], 2.4, { ease: true });
  await flyAlong(cq, [[1.2, 0.62, 3.2], [1.2, 2, 1.6], [0.8, 6.5, -1.0], [0, 9, -2.0]], 1.6, { ease: true });
  holdBall(cq); level(cq); level(wq);
  const cm = new THREE.Object3D(); cm.position.y = 0.9; cord.add(cm); cam.follow = cm; cam.followOff.set(3.2, 1.2, -3.6); cam.rate = 5; cam.yaw = cam.pitch = 0;
  await talk([['quibble', 'THORNE has the Inkling! Of course she does. She’s off down the pitch like a ' + B('meteor') + '!']]);
  FX.whoosh(2);
  await flyAlong(cq, [[0, 9, -2], [3, 10, 4], [1.5, 10.6, 12]], 2.2);
  const ch = hoverer(cq, V3(1.5, 10.6, 12.6), 0.6);
  shot('hoopsE', false, 2.5);
  await wait(0.5); await throwBall(EMBER_HOOP, 0.9, 0.6); goal(4, 'e', '#ff9a4a');
  await talk([
    ['quibble', 'Thorne scores! Ten points to Ember! Oh, that was cheeky. That was very, very cheeky.', { shot: 'hoopsE' }],
    ['crowd', 'EM-BER! EM-BER! EM-BER!', { shot: 'standsE' }],
  ]);
  cord.remove(cm);
  // the Inkling comes back to the middle, and this time Wren is ready
  let cordH = null;
  ball.position.set(0, 3, 21); throwBall([0, 8.2, 0], 1.6, 2);
  ch.stop(); flyAlong(cq, [here(cq), [5, 9.5, 6], [6, 8.8, -1]], 2.4, { ease: true }).then(() => { cordH = hoverer(cq, V3(5.5, 8.8, -1.5), 1.2); });
  followWren([2.4, 0.9, 3.4], 3); FX.whoosh(1.6);
  await flyAlong(wq, [here(wq), [-1.2, 8.4, 0.6], [0, 8.2, 0.2]], 1.6, { ease: true });
  holdBall(wq);
  await talk([
    ['quibble', 'And ASHBY has it! The new girl! She’s holding on like a limpet!'],
    ['wren', 'Okay. Okay okay okay. Hoops. Where are the hoops?', { face: ['wren', { surprised: 0.5 }] }],
    ['theo', 'THE OTHER WAY, WREN!', { shot: 'friendsStand' }],
  ]);
  wren.userData.A.face = null;
  followWren([2.0, 0.8, 3.0], 3); FX.whoosh(1.8);
  await flyAlong(wq, [[0, 8.2, 0.2], [-1.5, 9, -4], [-0.5, 9.6, -10.5]], 2.2, { ease: true });
  let wh = hoverer(wq, V3(-0.5, 9.6, -11), 0.35, V3(...STAR_HOOP));
  followWren([2.4, 0.7, 3.2], 4);
  await castSpell(4, 'Shoot for the hoop!', { shot: false, onCast: (n, T, ok) => { if (ok) setTimeout(() => { throwBall(STAR_HOOP, 1.0, 0.5).then(() => goal(1, 's', '#b48cff')); }, 300); } });
  await wait(2.2);
  await talk([
    ['quibble', 'ASHBY SCORES! One goal each! Look how ' + B('spry') + ' she is up there! Hollis who?', { shot: 'goalS' }],
    ['crowd', 'STAR-LIGHT! STAR-LIGHT!', { shot: 'stands' }],
  ]);
  // ...and then the quill bucks
  followWren([2.6, 0.9, 3.6], 3);
  music.cue('battle'); FX.hex(); wh.aim = null; tween(1.2, k => { wh.wob = 0.15 + k * 2.2; wh.r = 0.8 + k * 1.4; });
  if (cordH) cordH.stop(); flyAlong(cq, [here(cq), [3.4, 9.6, -5.5], [2.6, 9.9, -9.2]], 3.0, { ease: true }).then(() => { cordH = hoverer(cq, V3(2.4, 9.9, -9.8), 0.6); });
  await talk([
    [null, 'Then, without any warning at all, Wren’s quill bucked like a ' + B('restive') + ' horse.', { face: ['wren', { surprised: 1 }] }],
    ['wren', 'Whoa! WHOA! Stop it! I didn’t say anything!'],
    [null, 'It bucked again, and spun, and tried its very best to throw her off.'],
    ['quibble', 'Oh dear. Oh dear, oh dear. That is NOT how a quill is meant to fly.', { shot: 'quibble' }],
  ]);
  R.pitch.cheer.k = 0.05; FX.groan();
  await talk([
    [null, 'Down in the teachers’ box, Professor Nightingale was on her feet. She was staring straight up at Wren, and her lips were moving very fast.', { shot: 'teachers' }],
    ['theo', 'It’s Nightingale! She’s hexing it! Look at her!', { shot: 'friendsStand' }],
    ['ada', 'Or she’s saying a counter-charm. You can’t tell from down here. This needs ' + B('scrutiny') + ', Theo, not shouting.'],
    ['mibs', 'And look who’s right next to her! Cordelia!'],
    [null, 'Cordelia Thorne was circling closer and closer to Wren’s bucking quill, her face very white.', { shot: [[-2.6, 11.2, -2.6], [1.0, 9.6, -10.4]] }],
    [null, 'And in the teachers’ box, Professor Ashgrove had his eyes shut tight, and his lips were moving too. He looked terribly, terribly worried.', { shot: [[17.5, 4.55, 0.9], [19.0, 4.5, 1.4]], face: ['ashgrove', { relaxed: 1, happy: 0, sad: 0.3 }] }],
    ['wexley', 'ASHBY! Spell! Spell it OFF you! Five words, as hard as you can!', { shot: 'wexley', do: () => FX.whistle() }],
  ]);
  wren.userData.A.face = null; ash.userData.A.face = null;
  followWren([2.6, 0.9, 3.6], 3);
  await castSpell(5, 'Break the hex!', { shot: false, weak: m => `The quill shrugs off a ${m}-word spell. It needs <b>5</b> in a row to break this!`,
    onCast: (n, T, ok) => { if (ok) { FX.zap(); puff(worldPos(wren), '#e8e2ff', 18, 0.6); setTimeout(() => tween(1.4, k => { wh.wob = 2.35 - k * 2.2; wh.r = 2.2 - k * 1.4; }), 300); } } });
  await wait(2.0); music.cue('match'); R.pitch.cheer.k = 0.35;
  await talk([
    [null, 'The quill gave one last shudder, like a dog shaking off bathwater. Then it went still.'],
    ['wren', 'Good quill. Good, good quill. Please don’t do that again.', { face: ['wren', { happy: 0.3 }] }],
    ['quibble', 'She’s back! She’s still on! One goal each, and the NEXT goal wins the match!', { shot: 'quibble' }],
  ]);
  wren.userData.A.face = null;
  // the last Inkling: a race, and Cordelia swerves away at the very last moment
  ball.position.set(0, 8, -18); throwBall([0, 8.6, -4], 1.4, 1.5);
  wh.stop(); cordH && cordH.stop();
  shot([[-6, 7, 4], [0, 8.6, -4]], false, 2);
  FX.whoosh(2);
  flyAlong(cq, [here(cq), [3, 8.8, -2.5], [1.2, 8.7, -3.6], [2.6, 10, -6.5]], 1.9);
  await flyAlong(wq, [here(wq), [-2.5, 9.0, -6.5], [-0.6, 8.7, -4.4], [0, 8.6, -4]], 1.5, { ease: true });
  holdBall(wq);
  await talk([
    [null, 'Cordelia was closer. Wren was nearly sure of it. But at the very last moment, Cordelia swerved away, and the Inkling landed in Wren’s hands instead.', { shot: [[-1.6, 9.4, -1.4], [0, 8.7, -4]] }],
    ['cordelia', 'Well? Go on, then!', { shot: [[1.4, 10.4, -4.4], [2.6, 10.1, -6.5]] }],
  ]);
  followWren([2.0, 0.8, 3.0], 3); FX.whoosh(1.4);
  await flyAlong(wq, [[0, 8.6, -4], [-0.4, 9.4, -8], [-0.5, 9.6, -11]], 1.4, { ease: true });
  wh = hoverer(wq, V3(-0.5, 9.6, -11.4), 0.3, V3(...STAR_HOOP));
  followWren([2.4, 0.7, 3.2], 4);
  await castSpell(6, 'Win the match!', { shot: false, onCast: (n, T, ok) => { if (ok) setTimeout(() => { throwBall(STAR_HOOP, 1.0, 0.5).then(() => { goal(1, 's', '#ffe27a'); [0, 2].forEach(i => puff(R.pitch.hoops[i].position, '#c8a8ff', 14, 0.8)); }); }, 300); } });
  await wait(2.4); music.cue('theme');
  await talk([
    ['quibble', 'STARLIGHT WINS! Two goals to one! What a ' + B('hectic') + ', ' + B('reckless') + ', utterly wonderful match!', { shot: 'goalS' }],
    ['crowd', 'WREN! WREN! WREN!', { shot: 'stands' }],
  ]);
  // everyone back down
  wh.stop(); followWren([2.4, 1.0, 3.4], 2); FX.whoosh(2);
  flyAlong(cq, [here(cq), [3, 5, -1], [1.6, 0.62, 2.0]], 3.0, { ease: true });
  await flyAlong(wq, [here(wq), [-2, 5, -2], [-1.0, 0.62, 1.8]], 3.0, { ease: true });
  dismount(wren, [-1.0, 0, 2.6, Math.PI]); dismount(cord, [1.6, 0, 2.8, Math.PI]);
  wq.rotation.set(0, 0, 0); cq.rotation.set(0, 0, 0); wq.position.y = cq.position.y = 0.3;
  score(false); room.cheer.k = 0.6;
  // friends come running; teachers come down
  theo.position.set(-2.6, 0, 4.6); mibs.position.set(-3.3, 0, 5.2); ada.position.set(-2.0, 0, 5.4);
  [theo, mibs, ada].forEach(p => p.rotation.y = 2.5);
  ngale.position.set(1.2, 0, 5.6); ngale.rotation.y = -2.51; ash.position.set(2.2, 0, 5.4); ash.rotation.y = -2.29; turnTo(wren, -0.67, 0.4);
  await talk([
    ['theo', 'You were BRILLIANT! You were also very nearly dead! But mostly brilliant!', { shot: [[-0.9, 1.5, 3.0], [-2.7, 1.15, 5.0]] }],
    ['mibs', 'I screamed so loud I think I broke my voice.'],
    ['ada', 'Your quill was hexed. That wasn’t bad flying. Somebody did that to you on purpose.'],
  ]);
  turnTo(wren, 1.49, 0.5); turnTo(cord, -1.65, 0.5);
  await talk([
    ['cordelia', 'Don’t look at me like that, Ashby. It wasn’t me. Whatever that was.', { shot: [[-0.3, 1.5, 2.0], [1.6, 1.3, 2.8]] }],
    ['cordelia', 'I don’t need to hex anybody to beat them.'],
    ['wren', 'You let me have the Inkling. At the end.', { shot: [[0.7, 1.45, 2.2], [-1.0, 1.25, 2.6]] }],
    ['cordelia', 'I have no idea what you’re talking about.', { shot: [[-0.3, 1.5, 2.0], [1.6, 1.3, 2.8]] }],
  ]);
  walkTo(cord, 6, 4, 1.2).then(() => { cord.visible = false; });
  turnTo(wren, 0.63, 0.5);
  await talk([
    ['nightingale', 'Your quill, Miss Ashby. I will be keeping it.', { shot: [[-0.2, 1.7, 3.7], [1.2, 1.6, 5.6]] }],
    ['wren', 'Keeping it? Why?'],
    ['nightingale', 'Because somebody put a hex on it, and I intend to find out who. Nobody is to touch it. Not you. Not anybody.'],
    ['ashgrove', 'Vesper, the poor girl has just been shaken half to pieces. Surely she can keep her own quill?', { shot: [[1.0, 1.7, 3.8], [2.2, 1.6, 5.4]] }],
    ['nightingale', 'No.', { shot: [[-0.2, 1.7, 3.7], [1.2, 1.6, 5.6]] }],
    ['ashgrove', 'Well. Wonderful flying, Wren. Truly. You must have been terrified up there.', { shot: [[1.0, 1.7, 3.8], [2.2, 1.6, 5.4]] }],
    ['wren', 'A bit.', { shot: [[0.0, 1.35, 4.4], [-1.0, 1.25, 2.6]] }],
    ['ashgrove', 'Of course you were. Of course.', { shot: [[1.0, 1.7, 3.8], [2.2, 1.6, 5.4]] }],
  ]);
  tween(2.0, k => { wq.position.set(-1.0 + k * 2.0, 0.3 + k * 0.9, 1.8 + k * 3.6); });
  await walkTo(ngale, 1.0, 9, 1.0);
  save(2);
}

// ================================================================ 3. Clues by the fire
async function sceneCommon() {
  const room = R.common;
  await card('That Night', 'The Starlight Common Room', async () => {
    enter('common'); clearPeople(); S.quill.visible = false; score(false);
    seatWren(room.spots.wren);
    ada = await kid('ada', room.spots.ada, true); theo = await kid('theo', room.spots.theo, true); mibs = await kid('mibs', room.spots.mibs, true); toadOn(theo);
    bringComma([-0.6, 0.05, -2.6]); comma.rotation.y = 0.4;
    room.board.lines = []; room.board.draw(); room.doorSign.set('STARLIGHT INK');
    shot('open', true); music.cue('mystery');
  });
  await talk([
    [null, 'That night, long after the other Starlights had gone up to bed, four friends sat round the common-room fire. Snow was still falling past the windows.', { shot: 'open' }],
    [null, 'Comma had curled up in front of the fire, and was snoring very small snores.', { shot: 'fire' }],
    ['ada', 'Right. Let’s be sensible about this. We write down what we actually saw. Not what we think. What we SAW.', { shot: 'ada' }],
  ]);
  const add = l => { room.board.lines.push(l); room.board.draw(); FX.tink(); };
  await talk([
    ['ada', 'One. Professor Nightingale was staring at Wren, and her lips were moving.', { shot: 'board', do: () => add('Nightingale: staring, lips moving') }],
    ['ada', 'Two. Cordelia was flying very close to Wren’s quill.', { do: () => add('Cordelia: flying very close') }],
    ['ada', 'Three. The hex started right after Wren scored.', { do: () => add('Hex began after Wren scored') }],
    ['theo', 'Four. It was Nightingale, and she took the quill so she can destroy the evidence. It’s ' + B('evident') + '. It’s SO evident.', { shot: 'sofa' }],
    ['ada', 'That’s not how evidence works, Theo.', { shot: 'ada' }],
    ['mibs', 'What if Cordelia was trying to help? She let Wren have the Inkling.', { shot: 'sofa' }],
    ['theo', 'Cordelia Thorne has never helped anyone in her life. If she tried, she would ' + B('explode') + '.'],
    ['wren', 'Professor Ashgrove had his eyes shut. His lips were moving too. He looked so worried about me.', { shot: 'wren' }],
    ['ada', 'He was probably saying a counter-charm. Or praying. Either way, that’s kind of him. I’ll put it down anyway.', { shot: 'board', do: () => add('Ashgrove: eyes shut, lips moving') }],
    ['ada', 'So. Three people with their lips moving, and no proof at all. Guessing is how people end up in ' + B('ghastly') + ' trouble.', { shot: 'ada' }],
    ['wren', 'Then we stop guessing. We find out.', { shot: 'wren' }],
  ]);
  // tink: the door sign loses a letter
  await wait(0.6); FX.tink(); room.doorSign.set('STARL  GHT INK');
  await talk([
    [null, 'Something above the door went <i>tink</i>.', { shot: 'door' }],
    [null, 'The painted sign over the door used to say STARLIGHT INK. Now one of them was missing. It had not fallen off. There was nothing on the floor. It was simply gone.'],
    ['mibs', 'Where did the I go?', { shot: 'sofa' }],
    ['theo', 'Maybe it got bored.'],
    ['ada', 'Letters don’t get bored. Letters don’t just disappear out of words, either. That’s not a thing.', { shot: 'ada' }],
    ['wren', 'It is now.', { shot: 'wren' }],
  ]);
  // Wren gets up and spells the name back
  wren.userData.A.sit = 0; wren.position.set(-1.2, 0, -1.6); await walkTo(wren, -0.3, 2.8, 1.0); await turnTo(wren, 0, 0.4);
  await ask('starlight', 'Spell the word back onto the door', tries => tries < 2 ? 'Not quite. It’s two words joined together: <b>star</b> + <b>light</b>. Listen for the silent <b>gh</b>!' : 'It’s spelled <b>starlight</b>: s-t-a-r-l-i-g-h-t.', 'door');
  FX.chime(880); tween(2.4, k => room.doorSign.set('STARLIGHT INK', k * k)); puff(V3(0, 2.65, 4.9), '#c8b0ff', 14, 0.5);
  await talk([
    [null, 'The I came back. But it came back slowly, as if it had been somewhere very far away and very cold.', { shot: 'door' }],
    ['wren', 'Margin eats typos. So what eats letters?', { shot: [[-0.6, 1.5, 1.0], [-0.3, 1.3, 2.8]] }],
    [null, 'Nobody had an answer to that. Ada picked up her pencil and, very slowly, added one more line to the clue board.', { shot: 'board', do: () => add('Something is eating LETTERS') }],
    ['ada', 'I don’t like this. I don’t like this one bit.'],
  ]);
  music.cue('mystery', { fade: 3 });
  await talk([
    [null, 'That night, all over Quillmoor, small words began to go missing.', { shot: 'window' }],
    [null, 'A “the” from a history book. An “and” from a recipe for pumpkin bread. And from a painting on the third floor, the name of the old wizard in it.'],
    [null, 'In the morning, nobody in the whole castle could remember what he had been called.'],
  ]);
  await wait(1.4); save(3);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  score(false);
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 5</div><h2>Next: Missing Words</h2>
    <p>Words are vanishing from Quillmoor, and the things they named are starting to fade. Margin the dragon knows where to look. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch6">Begin Chapter 6</a><a class="btn ghost" href="#hall">Visit the Hall of Echoes</a><button class="btn ghost" id="again">Play Chapter 5 again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('pitch'); S.quill.visible = true; standWren(R.pitch.spots.wren); shot('wide', true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(2, +jump)); // ?scene=0..2 for testing
music.cue('theme');
const RUN = [sceneMorning, sceneMatch, sceneCommon];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 3 ? 'Continue Chapter 5' : 'Begin Chapter 5';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 3 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C5 = { E, R, S, RUN, play };
