// Chapter 4: The Night of Lanterns.
// The autumn Lantern Festival on the shore of Lake Inkwell (Wren's spelled words float up on paper lanterns,
// and kind Professor Ashgrove is very interested in her black ink), a late trip to the Great Library to meet
// Margin the typo-eating dragon, and the friends' first real spell battle: a book golem that tears itself
// out of the Restricted Section. Afterwards, a crossed-out letter goes into a teacher's pocket.
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeStory, V3, wait } from './story.js?v=33';
import { buildRooms4 } from './rooms4.js?v=8';
import { makeToad, makeInkpup, makeDragon, makeBookGolem } from './creatures.js?v=2';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch4';
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 4: <i>The Night of Lanterns</i></p>
  <p>Paper lanterns over Lake Inkwell, a dragon who eats typos, and something very large made entirely of books.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch3">Back to Chapter 3</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const css = document.createElement('style');
css.textContent = `
  #boss { position: fixed; left: 50%; top: max(16px, env(safe-area-inset-top)); transform: translateX(-50%); z-index: 6; display: none; text-align: center;
    font: 700 16px 'Cinzel', serif; letter-spacing: .12em; color: var(--parch); background: rgba(20,14,36,.82); border: 1px solid rgba(232,196,106,.5); border-radius: 14px; padding: 8px 18px 10px; }
  #boss.show { display: block; } #boss .pips { display: flex; gap: 8px; justify-content: center; margin-top: 6px; }
  #boss .pip { width: 46px; height: 10px; border-radius: 5px; background: #ffb040; box-shadow: 0 0 10px #ff9a30; transition: all .5s; }
  #boss .pip.gone { background: rgba(255,255,255,.12); box-shadow: none; } #boss small { display: block; font: italic 13px Georgia, serif; letter-spacing: 0; opacity: .8; margin-top: 4px; }
  body.talking #boss { opacity: .75; }`;
document.head.appendChild(css);
const bossBox = document.createElement('div'); bossBox.id = 'boss';
bossBox.innerHTML = `THE BOOK GOLEM<div class="pips"><div class="pip"></div><div class="pip"></div><div class="pip"></div></div><small>three bindings hold it together</small>`;
document.body.appendChild(bossBox);
function boss(show, left = 3, note) { bossBox.classList.toggle('show', show); bossBox.querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('gone', i >= left)); if (note) bossBox.querySelector('small').textContent = note; }

const E = makeEngine($('c'));
$('loading').textContent = 'Lighting the lanterns...';
const R = buildRooms4();
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], reginald: ['Sir Reginald', '#c8d870'],
  ashgrove: ['Professor Ashgrove', '#f0c890'], nightingale: ['Professor Nightingale', '#b8b8c8'], vale: ['Archmistress Vale', '#c8b0ff'],
  margin: ['Margin', '#9fd8c0'], golem: ['The book golem', '#ffb040'], duck: ['The duck', '#ffe070'], comma: ['Comma', '#b8a8ff'], slot: ['The returns slot', '#e8dcc0'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, shot, person, clearPeople, walkTo, turnTo, tween, castSpell, practice, ask, cam } = S;
E.bloom.threshold = 0.85;
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; wren.rotation.set(0, 0, 0); E.scene.fog = null; });

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500, sweep) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(hz, a.currentTime + t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + t0 + dur);
  const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  whoosh(d = 1.2) { hiss(0, d, 0.12, 400, 2400); },
  slam() { tone(70, 0, 0.45, 'sine', 0.22, 40); hiss(0, 0.3, 0.16, 500); },
  stomp() { tone(55, 0, 0.6, 'sine', 0.25, 35); hiss(0, 0.4, 0.1, 300); },
  roar() { tone(110, 0, 1.4, 'sawtooth', 0.06, 70); tone(82, 0.05, 1.4, 'sawtooth', 0.05, 55); hiss(0, 1.4, 0.1, 600, 300); },
  flutter() { for (let k = 0; k < 16; k++) hiss(k * 0.06, 0.05, 0.05, 2600 + Math.random() * 1500); },
  chomp() { tone(300, 0, 0.08, 'square', 0.05, 120); hiss(0.02, 0.08, 0.08, 1800); },
  hiccup() { tone(700, 0, 0.12, 'triangle', 0.05, 1100); },
  clank() { tone(900, 0, 0.3, 'square', 0.03, 400); tone(1300, 0.05, 0.4, 'triangle', 0.03); hiss(0, 0.2, 0.08, 3500); },
  quack() { tone(520, 0, 0.16, 'sawtooth', 0.05, 380); tone(500, 0.2, 0.16, 'sawtooth', 0.05, 360); },
  zap() { hiss(0, 0.5, 0.14, 5000, 800); tone(1200, 0, 0.4, 'square', 0.03, 200); },
  shield() { tone(440, 0, 0.9, 'sine', 0.05, 880); tone(660, 0.05, 0.9, 'triangle', 0.03); },
  thud(k = 0) { tone(160 + k * 20, 0, 0.12, 'sine', 0.08, 90); },
  slot() { tone(988, 0, 0.12, 'triangle', 0.04); tone(1319, 0.1, 0.2, 'triangle', 0.04); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- little helpers
const INK_OF = { theo: 'starlight', mibs: 'starlight', ada: 'starlight' };
async function kid(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry, false, null, INK_OF[id] ? { ink: INK_OF[id] } : {}); CAST[id] = { p }; return p; }
async function grown(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry); CAST[id] = { p }; return p; }
function standWren([x, y, z, ry]) { wren.position.set(x, y, z); wren.rotation.y = ry; wren.userData.A.sit = 0; }
function toadOn(theo) { const t = makeToad(); t.scale.setScalar(0.9); const ry = theo.rotation.y; theo.rotation.y = 0; theo.updateMatrixWorld(true); theo.userData.attach('head', t, V3(0, 0.24, 0)); theo.rotation.y = ry; S.tickers.add(t.tick); S.people.push(t); CAST.reginald = { p: t }; return t; }
function thing(obj, parent) { (parent || S.room.g).add(obj); S.people.push(obj); if (obj.tick) S.tickers.add(obj.tick); return obj; }
function worldPos(o) { const v = new THREE.Vector3(); o.getWorldPosition(v); return v; }
const puffTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(220,200,255,0.5)');
function puff(pos, col = '#c8a8ff', n = 10, size = 0.35) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); E.scene.add(s);
    const v = V3((Math.random() - 0.5) * 1.2, Math.random() * 0.9, (Math.random() - 0.5) * 1.2);
    tween(0.9 + Math.random() * 0.4, (k2, raw) => { s.position.addScaledVector(v, 0.016); const sc = size * (0.4 + raw * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - raw; }).then(() => { E.scene.remove(s); s.material.dispose(); });
  }
}
// a word floating in the air as glowing text (typos that come loose, for Margin to eat)
function wordSprite(text, col = '#ff7a6a') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.font = '700 64px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = col; x.shadowBlur = 18; x.fillStyle = '#fff2e8'; x.fillText(text, 256, 66);
  x.strokeStyle = col; x.lineWidth = 6; const w = Math.min(480, x.measureText(text).width + 20); x.beginPath(); x.moveTo(256 - w / 2, 70); x.lineTo(256 + w / 2, 62); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(1.2, 0.3, 1); return s;
}
// Comma trots after Wren wherever she goes
let comma = null; const follow = dt => {
  if (!comma || !comma.visible || !comma.parent) return;
  const back = V3(wren.position.x - Math.sin(wren.rotation.y) * 0.55 + Math.cos(wren.rotation.y) * 0.3, 0.05, wren.position.z - Math.cos(wren.rotation.y) * 0.55 - Math.sin(wren.rotation.y) * 0.3);
  const d = back.clone().sub(comma.position); d.y = 0; const L = d.length();
  if (L > 0.12) { d.normalize(); comma.position.addScaledVector(d, Math.min(L, (L > 1.2 ? 2.6 : 1.4) * dt)); comma.rotation.y = Math.atan2(d.x, d.z); comma.userData.S.mode = 'walk'; } else comma.userData.S.mode = 'idle';
};
S.extra.add(follow);
function makeComma() { const c = makeInkpup('#1c1430'); c.scale.setScalar(0.85); const st = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(0, 0.36, 0.2); st.rotation.x = -0.6; c.add(st); return c; }
function bringComma() { comma = makeComma(); comma.position.set(wren.position.x + 0.4, 0.05, wren.position.z + 0.5); thing(comma); CAST.comma = { p: comma }; }

let theo, mibs, ada, ash, ngale, vale, margin, golem;

// ================================================================ 1. The Lantern Festival
async function sceneFestival() {
  const room = R.festival;
  await card('Saturday Night', 'The Lantern Festival', async () => {
    enter('festival'); clearPeople(); S.quill.visible = true; standWren(room.spots.wren);
    theo = await kid('theo', room.spots.theo); mibs = await kid('mibs', room.spots.mibs); ada = await kid('ada', room.spots.ada); toadOn(theo);
    ash = await grown('ashgrove', room.spots.ashgrove); bringComma();
    shot('open', true); music.cue('home');
  });
  await talk([
    [null, 'On the last Saturday in October, the whole school came down to the shore of Lake Inkwell for the Night of Lanterns.', { shot: 'open' }],
    [null, 'There were caramel quills and word-toss stalls and strings of little lights, and hundreds of paper lanterns drifting out over the water like slow, warm stars.', { shot: 'wide' }],
    ['theo', 'I have had four caramel quills. Five. I have had five caramel quills.', { shot: 'friends' }],
    ['reginald', 'Rrribbit.'],
    ['mibs', 'Look at them all! Every single one of those lanterns has a word on it.'],
    ['ada', 'Seven hundred and twelve so far. I’ve been counting.'],
    ['ashgrove', 'Then let’s make it seven hundred and thirteen! Come on, come on. First-years fly free.', { shot: 'ashgrove' }],
    [null, 'Professor Ashgrove taught Counterspelling. He was new this year, and he was already everybody’s favourite. He laughed at his own jokes, and he had never once given anybody detention.'],
    ['ashgrove', 'And you must be Wren Ashby. The girl with the black ink.'],
    ['wren', 'Everyone keeps saying it like that.', { shot: 'wren' }],
    ['ashgrove', 'Like what? Like it’s wonderful? Because it is. Black ink is very, very rare. I would love to see what it can do.', { shot: 'ashgrove' }],
    ['ashgrove', 'Here’s how it works. Spell a word, and a lantern will carry it up to the stars. The better you spell, the higher it flies.'],
  ]);
  const from = V3(0.1, 1.6, 0.9), cols = ['#ffb860', '#c8b0ff', '#9ad8ff', '#ff9a8a', '#ffd27a'], sent = [];
  await practice(5, 'Send up the lanterns', { onCorrect: (n, word) => { sent.push(word); R.festival.release(word, from.clone().add(V3((n - 3) * 0.25, 0, 0)), cols[(n - 1) % 5]); FX.whoosh(0.8); FX.chime(660 + n * 60); } }, 'spell');
  shot('sky', false, 1.2); await wait(3.2);
  await talk([
    [null, `Wren’s lanterns rose together, higher and higher, far above all the others. Her words glowed on their paper sides: <i>${sent.join(', ')}</i>.`, { shot: 'sky' }],
    [null, 'Somebody down on the shore went “Ooooh.”'],
    ['ashgrove', 'Well, well. Higher than anyone’s tonight.', { shot: 'ashgrove' }],
    [null, 'For just a moment, Professor Ashgrove was not smiling. Then he was again, so quickly that Wren decided she must have imagined it.'],
    ['ada', 'Oh no. Oh no, no, no. It’s half past eight.', { shot: 'friends' }],
    ['ada', 'My library book is due back tonight. <i>A Short History of the Semicolon</i>. The fine is three vowels a day!'],
    ['theo', 'Three vowels? What do they do with them?'],
    ['ada', 'Nobody knows. That’s what makes it frightening.'],
    ['mibs', 'If we go to the library, can we see Margin? Please? I have never seen a real dragon up close.'],
    ['wren', 'Come on. We’ll be back before the fireworks.', { shot: 'wren' }],
  ]);
  shot([[0.9, 1.4, -1.6], [0.2, 1.3, 4]], false, 1.0);
  for (const [p, x, z] of [[theo, 5.5, 9], [mibs, 4.6, 9.6], [ada, 6.4, 9.4]]) walkTo(p, x, z, 1.2);
  walkTo(wren, 5.4, 10.2, 1.2); await wait(2.2);
  await talk([[null, 'Professor Ashgrove watched them go, all the way up the hill, until the castle doors had closed behind them.', { shot: [[0.6, 1.5, -0.4], [1.9, 1.55, 1.0]] }]]);
  save(1);
}

// ================================================================ 2. The Great Library
async function setupLibrary() {
  const room = R.library;
  enter('library'); clearPeople(); S.quill.visible = true; standWren(room.spots.wren);
  theo = await kid('theo', room.spots.theo); mibs = await kid('mibs', room.spots.mibs); ada = await kid('ada', room.spots.ada); toadOn(theo); bringComma();
  margin = makeDragon(); margin.scale.setScalar(0.32); margin.position.set(...room.spots.perch); margin.rotation.y = Math.PI * 0.85; thing(margin); CAST.margin = { p: margin };
  room.gate.leaves.forEach(l => l.rotation.y = 0); room.gate.chain.visible = true; room.gate.chain.position.set(0, 2.0, 0.08); room.gate.chain.rotation.set(0, 0, 0); room.gate.light.intensity = 0;
}
async function sceneLibrary() {
  const room = R.library;
  await card('Half Past Eight', 'The Great Library', async () => { await setupLibrary(); room.notice.set('QUIET IN THE LIBARY'); shot('open', true); music.cue('mystery'); });
  await talk([
    [null, 'The Great Library was so tall that nobody had ever seen the top of it. It was so tall, in fact, that it had its own weather.', { shot: 'up' }],
    [null, 'Over the Meteorology section, a small grey cloud was drizzling politely into a brass bucket.', { shot: 'cloud' }],
    ['theo', 'Is it always raining in there?', { shot: 'friends' }],
    ['ada', 'Only over Meteorology. The Poetry section gets fog.'],
  ]);
  shot('desk', false, 1.0); await walkTo(ada, 0.6, 6.5, 1.0);
  FX.slot();
  await talk([
    [null, 'Ada slid her book into the returns slot.', { shot: 'desk' }],
    ['slot', 'Thank you! Only four minutes late. We forgive you.'],
    ['ada', 'Oh, thank goodness.'],
    ['mibs', 'Where is she? Is there really a dragon?', { shot: 'friends' }],
    [null, 'Something on the brass perch above the desk opened one golden eye.', { shot: 'perch' }],
  ]);
  margin.userData.S.mode = 'fly'; FX.flutter();
  const p0 = margin.position.clone(), p1 = V3(0.35, 1.75, 2.7);
  await tween(1.6, (k, raw) => { margin.position.lerpVectors(p0, p1, k); margin.position.y += Math.sin(raw * Math.PI) * 0.6; margin.rotation.y = Math.PI * 0.85 + k * (Math.PI * 0.15); });
  await talk([
    [null, 'Margin the library dragon was about the size of a cat, and the colour of old parchment, with tiny letters printed all over her scales. She ate typos. It was the only thing she ever ate.', { shot: [[1.5, 1.55, 1.1], [0.2, 1.7, 2.8]] }],
    ['mibs', 'Hello, Margin. Oh, you are beautiful. Look at your little claws!'],
    [null, 'But Margin wasn’t looking at Mibs. She was glaring at the sign beside the desk.'],
  ]);
  room.notice.set('QUIET IN THE LIBARY', [398, 74]);
  await talk([
    ['ada', 'Someone has spelled <i>library</i> wrong. On a sign. IN the library!', { shot: 'notice' }],
    ['theo', 'Can’t she just eat it?', { shot: 'friends' }],
    ['mibs', 'She can’t. Look, the sign is charmed. Only a proper spelling will shake the typo loose.'],
  ]);
  await ask('library', 'Fix the librarian’s sign', tries => tries < 2 ? 'Not quite. Say it slowly: <b>li</b>-<b>brar</b>-<b>y</b>. There’s an <b>r</b> hiding in the middle that people forget.' : 'It’s spelled <b>library</b>. Two r’s: li-b<b>r</b>a<b>r</b>-y.', 'notice');
  room.notice.set('QUIET IN THE LIBRARY'); FX.chime(880);
  const typo = wordSprite('LIBARY'); typo.position.set(-2.5, 1.8, 5.4); room.g.add(typo);
  shot([[-0.4, 1.9, 2.6], [-1.9, 2.0, 5.0]], false, 0.8);
  await tween(1.2, k => { typo.position.set(-2.5 + k * 0.9, 1.8 + k * 0.5, 5.4 - k * 0.9); });
  const m0 = margin.position.clone();
  await tween(0.7, k => { margin.position.lerpVectors(m0, typo.position, k); margin.rotation.y = Math.PI + 0.9; });
  FX.chomp(); room.g.remove(typo); typo.material.map.dispose(); typo.material.dispose(); await wait(0.5); FX.hiccup(); puff(margin.position.clone().add(V3(0, 0.15, 0)), '#b8b8c8', 5, 0.25);
  await talk([
    [null, 'Margin snapped the typo out of the air and swallowed it whole. Then she hiccupped out a tiny puff of grey smoke, shaped exactly like a question mark.'],
    ['ada', 'That is the most beautiful thing I have ever seen.', { shot: 'friends' }],
  ]);
  const m1 = margin.position.clone(); tween(1.4, k => margin.position.lerpVectors(m1, V3(...room.spots.perch), k)).then(() => { margin.userData.S.mode = 'idle'; });
  music.cue(null, { fade: 2 }); await wait(1.4);
  FX.slam(); room.shake.k = 0.6; await wait(0.9); FX.slam(); room.shake.k = 0.8; await wait(0.9); FX.slam(); room.shake.k = 1;
  await talk([
    [null, 'Then, from the very back of the library, came a sound like an enormous book being slammed shut. And then another. And another.', { shot: 'gateFar' }],
  ]);
  room.gate.light.intensity = 3; FX.clank();
  await talk([['theo', 'That’s the Restricted Section. That is the Restricted Section, isn’t it?', { shot: 'friends' }]]);
  // the chain falls, the gates swing open
  shot('gate', false, 0.8); await wait(0.6); FX.clank();
  const ch = room.gate.chain; await tween(0.6, (k, raw) => { ch.position.y = 2.0 - raw * raw * 1.95; ch.rotation.z = raw * 0.6; });
  await tween(1.4, k => { room.gate.leaves[0].rotation.y = -k * 1.5; room.gate.leaves[1].rotation.y = k * 1.5; });
  await assembleGolem();
  await talk([
    ['ada', 'That is a book golem. That is an actual book golem. They are not supposed to exist outside of chapter nineteen!', { shot: 'friends' }],
    ['wren', 'Everybody get behind me.', { shot: 'wren' }],
  ]);
  save(2);
}

// books tear off the shelves, whirl like starlings, and pile themselves into a giant
async function assembleGolem() {
  const room = R.library, at = V3(...room.spots.golem); music.cue('battle', { fade: 0.5 });
  golem = makeBookGolem(); golem.scale.setScalar(1.7); golem.position.copy(at); golem.visible = false; thing(golem); CAST.golem = { p: golem }; addBinding(golem);
  const cols = ['#6a2a2a', '#2a3a5a', '#3a4a2a', '#5a3a1a', '#3a2a4a', '#7a6a4a'], flock = [];
  for (let k = 0; k < 60; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.07), new THREE.MeshStandardMaterial({ color: cols[k % cols.length], roughness: 0.8 }));
    const s = k % 2 ? 1 : -1; b.position.set(s * 8.6, 1 + Math.random() * 10, -12 + Math.random() * 18); b.userData.from = b.position.clone(); b.userData.ph = Math.random() * 6; b.userData.d = Math.random() * 0.8; room.g.add(b); flock.push(b); }
  shot([[2.8, 2.6, 2.4], [0, 4.5, -8]], false, 0.6); FX.flutter(); setTimeout(() => FX.flutter(), 700); setTimeout(() => FX.flutter(), 1400);
  await tween(3.2, (k, raw) => { flock.forEach(b => { const u = Math.max(0, Math.min(1, (raw - b.userData.d * 0.3) / 0.7)); const e = u * u * (3 - 2 * u), a = b.userData.ph + raw * 9, r = (1 - e) * 3 + 0.4;
    const mid = V3(at.x + Math.cos(a) * r, at.y + 1.6 + Math.sin(raw * 6 + b.userData.ph) * (1 - e) * 1.5 + e * 0.6, at.z + Math.sin(a) * r);
    b.position.lerpVectors(b.userData.from, mid, Math.min(1, u * 1.6)); b.rotation.set(raw * 9 + b.userData.ph, raw * 7, 0); }); });
  flock.forEach(b => { room.g.remove(b); b.geometry.dispose(); b.material.dispose(); });
  golem.visible = true; puff(at.clone().add(V3(0, 2, 0)), '#ffb870', 14, 0.8); FX.stomp(); room.shake.k = 1;
  shot('golem', false, 0.5); await wait(0.6); FX.roar();
  await talk([[null, 'The books stacked themselves into legs, and arms, and a great square head. Two amber eyes blinked open in the dark.', { shot: 'golem' }]]);
}

// the glowing binding book in the golem's chest, its title full of typos
function addBinding(g) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = fixed => { x.fillStyle = '#4a1a2a'; x.fillRect(0, 0, 256, 320); x.strokeStyle = '#e8c46a'; x.lineWidth = 8; x.strokeRect(10, 10, 236, 300); x.fillStyle = '#ffd890'; x.textAlign = 'center';
    x.font = 'italic 26px Georgia'; x.fillText('The', 128, 70); x.font = '700 38px Georgia'; x.fillText(fixed ? 'Complete' : 'Compleat', 128, 120); x.fillText(fixed ? 'Spelling' : 'Speling', 128, 170);
    x.font = 'italic 26px Georgia'; x.fillText('of', 128, 210); x.font = '700 38px Georgia'; x.fillText(fixed ? 'Everything' : 'Evrything', 128, 258); t.needsUpdate = true; };
  draw(false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.8 })); m.position.set(0, 1.45, 0.34); m.castShadow = false; g.add(m);
  g.userData.binding = { mesh: m, fix: () => draw(true) };
}

// ================================================================ 3. The Book Golem (a spell battle)
async function battleSetup() {
  if (golem && golem.parent) return;                                          // arrived straight from the library scene
  await setupLibrary(); const room = R.library;
  room.gate.chain.position.y = 0.05; room.gate.leaves[0].rotation.y = -1.5; room.gate.leaves[1].rotation.y = 1.5; room.gate.light.intensity = 3; room.notice.set('QUIET IN THE LIBRARY');
  golem = makeBookGolem(); golem.scale.setScalar(1.7); golem.position.set(...room.spots.golem); thing(golem); CAST.golem = { p: golem }; addBinding(golem);
  music.cue('battle');
}
function bookVolley(fromP, toP, n = 7, shieldR = 0) {
  const cols = ['#6a2a2a', '#2a3a5a', '#3a4a2a', '#7a6a4a'];
  for (let k = 0; k < n; k++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.08), new THREE.MeshStandardMaterial({ color: cols[k % 4] })); b.position.copy(fromP); R.library.g.add(b);
    const tgt = toP.clone().add(V3((Math.random() - 0.5) * 1.6, Math.random() * 0.8, 0)), hit = shieldR ? tgt.clone().sub(fromP).setLength(fromP.distanceTo(tgt) - shieldR) .add(fromP) : tgt;
    wait(k * 0.12).then(() => tween(0.7, (kk, raw) => { b.position.lerpVectors(fromP, hit, raw); b.position.y += Math.sin(raw * Math.PI) * 1.2; b.rotation.set(raw * 12, raw * 8, 0); }))
      .then(() => { FX.thud(k); const bounce = V3((Math.random() - 0.5) * 3, 2, -2); const p0 = b.position.clone();
        return tween(0.8, (kk, raw) => { b.position.copy(p0).addScaledVector(bounce, raw); b.position.y = Math.max(0.05, p0.y + bounce.y * raw - 5 * raw * raw); b.rotation.x += 0.2; }); })
      .then(() => wait(3)).then(() => { R.library.g.remove(b); b.geometry.dispose(); b.material.dispose(); });
  }
}
async function golemStep(toZ, dur = 2.4) {
  const z0 = golem.position.z; golem.userData.S.mode = 'walk'; let beat = 0;
  await tween(dur, (k, raw) => { golem.position.z = z0 + (toZ - z0) * raw; const b = Math.floor(raw * dur * 1.6); if (b > beat) { beat = b; FX.stomp(); R.library.shake.k = 0.8; } });
  golem.userData.S.mode = 'idle';
}
async function sceneBattle() {
  const room = R.library;
  await battleSetup(); boss(true, 3, 'three bindings hold it together'); shot('battle', false, 0.8);
  await golemStep(-1.6, 3.4);
  await talk([
    [null, 'The golem stomped down the middle of the library. Every step shook the shelves, and a few frightened dictionaries jumped off by themselves.', { shot: 'battle' }],
    [null, 'Then it tore a whole row of books off the nearest shelf, and threw them.'],
  ]);
  // ---- round 1: Shield
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  dome.position.set(wren.position.x, 0, wren.position.z - 0.4); dome.scale.set(1.6, 1.4, 1); room.g.add(dome);
  await castSpell(4, 'Shield!', { shot: 'spell', onCast: (n, T, ok) => { if (!ok) return; FX.shield(); tween(0.5, k => { dome.material.opacity = k * 0.35; }); },
    weak: m => `A ${m}-word Spark! It fizzles in the air. A shield needs a <b>Spark</b>: 4 in a row!` });
  shot([[-1.9, 1.7, 7.8], [0.2, 1.7, -2]], false, 0.6); await wait(0.4);
  bookVolley(worldPos(golem).add(V3(0, 3.2, 0.6)), V3(wren.position.x, 1.2, wren.position.z), 8, 0.4 + 1.4); await wait(2.4);
  tween(1.0, k => { dome.material.opacity = 0.35 * (1 - k); }).then(() => room.g.remove(dome));
  await talk([
    [null, 'The books smacked into Wren’s shield, bounced off, and landed in a heap, sulking.', { shot: 'friends' }],
    ['mibs', 'YES! Wren, you did it!'],
    ['ada', 'Its chest. Look at its chest! There’s one book glowing right in the middle of it.', { shot: [[0.5, 2.3, 1.9], [0, 2.6, -1.6]] }],
    [null, 'The glowing book was bound in red leather. Its title said: <i>The Compleat Speling of Evrything</i>.'],
    ['ada', 'That’s the binding book. It’s holding the whole golem together. And it is absolutely FULL of typos.', { shot: 'friends' }],
    ['mibs', 'And Margin eats typos!'],
    ['wren', 'Then let’s get her some dinner.', { shot: 'wren' }],
  ]);
  // ---- round 2: Spark the binding
  await castSpell(5, 'Strike the binding book', { shot: 'spell', onCast: (n, T, ok) => { if (!ok) return; setTimeout(() => zap(), 300); },
    weak: m => `A ${m}-word Spark bounces off its cover! Strike harder with a <b>Glow</b>: 5 in a row!` });
  await wait(1.2); boss(true, 2, 'two bindings left');
  await talk([
    [null, 'A bolt of white light cracked across the library and hit the binding book square in the middle. The golem staggered back, and books rained off its shoulders.', { shot: 'battle' }],
    [null, 'Then it roared, and it swung round, and it lunged straight at Theo.'],
    ['theo', 'DUCK!', { shot: [[-0.2, 1.3, 2.4], [-0.8, 1.2, 4.4]] }],
  ]);
  // ---- Theo's homophone: a duck
  const duck = makeDuck(); duck.position.set(-1.2, 0, 0.2); thing(duck); CAST.duck = { p: duck }; puff(V3(-1.2, 0.5, 0.2), '#ffffff', 10, 0.5); FX.quack();
  await talk([
    [null, 'Theo meant “get down.” But Theo’s magic has always had trouble with words that sound the same.', { shot: [[-0.2, 1.0, 2.6], [-1.2, 0.35, 0.2]] }],
    [null, 'A large white duck appeared on the rug, right between Theo and the golem.'],
    ['duck', 'Quack.'],
  ]);
  shot([[1.2, 1.6, 2.2], [-0.8, 1.6, -4]], false, 0.8); await turnTo(golem, Math.atan2(duck.position.x - golem.position.x, duck.position.z - golem.position.z), 1.0);
  await talk([
    [null, 'The golem stopped. It looked at the duck. The duck looked at the golem.', { shot: [[1.2, 1.6, 2.2], [-0.8, 1.6, -4]] }],
    ['duck', 'Quack.', { do: () => FX.quack() }],
    [null, 'The golem had absolutely no idea what to do about a duck.'],
    ['theo', '...I meant to do that.', { shot: 'friends' }],
    ['ada', 'Wren! The title! If you spell the cover properly, the typos will come loose!'],
  ]);
  await turnTo(golem, 0, 0.6);
  // ---- round 3: fix the title so Margin can eat the typos
  await ask('everything', 'Fix the binding book’s title', tries => tries < 2 ? 'Not quite. It’s two words stuck together: <b>every</b> + <b>thing</b>. Don’t forget the e in the middle!' : 'It’s spelled <b>everything</b>: e-v-e-r-y-t-h-i-n-g.', [[0.5, 2.0, 2.4], [0, 2.75, -1.6]]);
  golem.userData.binding.fix(); FX.chime(880);
  const loose = ['Evrything', 'Speling', 'Compleat'].map((w, i) => { const s = wordSprite(w); s.position.copy(worldPos(golem.userData.binding.mesh)).add(V3(0, 0.2 - i * 0.25, 0.3)); room.g.add(s); return s; });
  margin.userData.S.mode = 'fly'; FX.flutter(); shot([[2.4, 2.3, 2.2], [0, 2.6, -1.6]], false, 0.8);
  await tween(1.0, k => { loose.forEach((s, i) => { s.position.x += (i - 1) * 0.012; s.position.y += 0.012; s.position.z += 0.008; }); });
  for (const s of loose) { const m0 = margin.position.clone(), to = s.position.clone(); await tween(0.55, k => { margin.position.lerpVectors(m0, to, k); }); FX.chomp(); room.g.remove(s); s.material.map.dispose(); s.material.dispose(); await wait(0.15); }
  FX.hiccup(); boss(true, 1, 'one binding left');
  await talk([
    [null, 'Margin swooped down from her perch and gobbled up the typos one, two, three, like peanuts.', { shot: [[2.4, 2.3, 2.2], [0, 2.6, -1.6]] }],
    [null, 'The golem shuddered from top to bottom. Its amber eyes flickered. It was coming apart at the seams.'],
    ['mibs', 'Now, Wren! Now, now, NOW!', { shot: 'friends' }],
  ]);
  const m2 = margin.position.clone(); tween(1.2, k => margin.position.lerpVectors(m2, V3(...room.spots.perch), k)).then(() => { margin.userData.S.mode = 'idle'; });
  // ---- round 4: Unbind it
  await castSpell(6, 'Unbind the golem!', { shot: 'spell', onCast: (n, T, ok) => { if (!ok) return; setTimeout(() => zap(true), 300); },
    weak: m => `A ${m}-word spell! The golem wobbles but holds. It needs a <b>Blaze</b>: 6 in a row!` });
  await wait(0.9); boss(true, 0, 'unbound!');
  await unbindGolem();
  room.g.remove(duck); S.people.splice(S.people.indexOf(duck), 1);
  await talk([
    [null, 'Every single book flew home to its own shelf and slid neatly back into its place. One of them said “Excuse me” as it went by.', { shot: 'open' }],
    [null, 'The duck went with them. Nobody ever found out which shelf it ended up on.'],
    [null, 'And then the Great Library was quiet again. Very, very quiet. Except for the rain over Meteorology.'],
  ]);
  boss(false); music.cue(null, { fade: 2 });
  save(3);
}
function zap(big) {
  const from = worldPos(wren).add(V3(0.1, 1.3, -0.2)), to = worldPos(golem.userData.binding.mesh);
  const pts = []; for (let k = 0; k <= 14; k++) { const p = from.clone().lerp(to, k / 14); if (k && k < 14) p.add(V3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0)); pts.push(p); }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: big ? 0xffe8a0 : 0xd8ecff, transparent: true }));
  R.library.g.add(line); FX.zap(); puff(to.clone(), big ? '#ffe0a0' : '#c8e0ff', big ? 18 : 10, big ? 0.9 : 0.5);
  tween(0.6, k => { line.material.opacity = 1 - k; }).then(() => { R.library.g.remove(line); line.geometry.dispose(); line.material.dispose(); });
  const z0 = golem.position.z; tween(0.5, (k, raw) => { golem.position.z = z0 - Math.sin(raw * Math.PI) * 0.6; golem.rotation.x = -Math.sin(raw * Math.PI) * 0.12; });
  if (!big) bookVolley(worldPos(golem).add(V3(0, 3.0, 0)), worldPos(golem).add(V3(0, 0, 1.2)), 5);
}
async function unbindGolem() {
  const room = R.library, at = worldPos(golem).add(V3(0, 2.0, 0)), cols = ['#6a2a2a', '#2a3a5a', '#3a4a2a', '#5a3a1a', '#3a2a4a', '#7a6a4a'];
  golem.visible = false; FX.roar(); puff(at.clone(), '#ffe0a0', 20, 1.0); room.shake.k = 1;
  const binding = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.4), new THREE.MeshStandardMaterial({ color: '#4a1a2a' })); binding.position.set(golem.position.x, 0.03, golem.position.z + 1.2); binding.rotation.y = 0.4; room.g.add(binding); room.binding = binding;
  const flock = [];
  for (let k = 0; k < 60; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.07), new THREE.MeshStandardMaterial({ color: cols[k % cols.length], roughness: 0.8 })); b.position.copy(at).add(V3((Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 1.0));
    b.userData.from = b.position.clone(); const s = k % 2 ? 1 : -1; b.userData.to = V3(s * 8.75, 1 + Math.random() * 11, -12 + Math.random() * 20); b.userData.d = Math.random() * 0.5; room.g.add(b); flock.push(b); }
  shot([[0.4, 3.0, 4.6], [0, 5, -8]], false, 0.6); FX.flutter(); setTimeout(() => FX.flutter(), 600);
  await tween(2.8, (k, raw) => { flock.forEach(b => { const u = Math.max(0, Math.min(1, (raw - b.userData.d * 0.4) / 0.6)), e = u * u * (3 - 2 * u); b.position.lerpVectors(b.userData.from, b.userData.to, e); b.position.y += Math.sin(e * Math.PI) * 2; b.rotation.set(e * 10, e * 6, 0); }); });
  flock.forEach(b => { room.g.remove(b); b.geometry.dispose(); b.material.dispose(); });
  FX.chime(1046);
}
function makeDuck() {
  const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#f4f2ea', roughness: 0.7 }), o = new THREE.MeshStandardMaterial({ color: '#f0a020', roughness: 0.5 }), k = new THREE.MeshStandardMaterial({ color: '#141414' });
  const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
  const body = add(new THREE.SphereGeometry(0.28, 16, 12), w, 0, 0.3, 0); body.scale.set(1, 0.8, 1.35);
  add(new THREE.SphereGeometry(0.16, 14, 10), w, 0, 0.62, 0.26); const bill = add(new THREE.BoxGeometry(0.12, 0.04, 0.14), o, 0, 0.6, 0.42);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.025, 8, 6), k, s * 0.08, 0.66, 0.37);
  const tail = add(new THREE.ConeGeometry(0.1, 0.2, 8), w, 0, 0.42, -0.4); tail.rotation.x = -1.0;
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.08, 0.1, 0.12), o, s * 0.1, 0.05, 0.05);
  g.tick = (dt, t) => { g.rotation.z = Math.sin(t * 4) * 0.05; bill.rotation.x = Math.max(0, Math.sin(t * 6)) * 0.1; }; g.userData.S = { mode: 'idle' };
  g.scale.setScalar(1.2); return g;
}

// ================================================================ 4. Afterwards
async function sceneAfter() {
  const room = R.library;
  if (!golem || !golem.parent) { await setupLibrary(); room.gate.chain.position.y = 0.05; room.gate.leaves[0].rotation.y = -1.5; room.gate.leaves[1].rotation.y = 1.5; room.notice.set('QUIET IN THE LIBRARY');
    if (!room.binding) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.4), new THREE.MeshStandardMaterial({ color: '#4a1a2a' })); b.position.set(0, 0.03, -0.4); b.rotation.y = 0.4; room.g.add(b); room.binding = b; } }
  room.gate.light.intensity = 0.6; music.cue('mystery', { fade: 3 });
  ash = await grown('ashgrove', [0.4, 0, 12.5, Math.PI]); shot([[0.5, 1.6, 2.0], [0.4, 1.5, 12]], false, 1.0);
  await walkTo(ash, 0.6, 0.6, 2.4);
  await talk([
    ['ashgrove', 'Is everyone all right? Is anybody hurt? I heard the shelves all the way from the shore!', { shot: [[-0.3, 1.5, 2.4], [0.6, 1.55, 0.6]] }],
    ['wren', 'We’re okay. There was a golem. And then there was a duck.', { shot: 'wren' }],
  ]);
  const bp = room.binding.position; await walkTo(ash, bp.x + 0.1, bp.z + 0.7, 1.2); await turnTo(ash, Math.PI, 0.4); ash.userData.A.sit = 0;
  // the scrap of paper with a crossed-out letter
  const sc = document.createElement('canvas'); sc.width = 128; sc.height = 128; const x = sc.getContext('2d'); x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#1a1020'; x.font = '700 88px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('L', 64, 68); x.strokeStyle = '#2a0a14'; x.lineWidth = 9; x.beginPath(); x.moveTo(18, 104); x.lineTo(110, 24); x.stroke();
  const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace;
  const scrap = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshStandardMaterial({ map: st, emissive: 0x3a0a2a, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
  scrap.position.set(bp.x, 0.07, bp.z); scrap.rotation.x = -Math.PI / 2; scrap.rotation.z = 0.3; room.g.add(scrap);
  const wob = dt => { scrap.rotation.z += Math.sin(performance.now() / 300) * dt * 0.4; }; S.extra.add(wob);
  await talk([
    [null, 'Professor Ashgrove knelt beside the binding book, which lay on the rug. Something was stuck to its cover: a torn scrap of paper, with a single letter on it.', { shot: [[bp.x + 0.5, 0.75, bp.z + 0.7], [bp.x, 0.05, bp.z]] }],
    [null, 'The letter had been crossed out. And it was moving, very slowly, the way something moves when it is breathing.'],
  ]);
  S.extra.delete(wob); const s0 = scrap.position.clone(), s1 = worldPos(ash).add(V3(0.2, 1.0, 0.2));
  await tween(0.6, k => { scrap.position.lerpVectors(s0, s1, k); }); room.g.remove(scrap);
  await talk([
    ['ashgrove', 'Nothing to worry about. Old books get terribly cranky in October. I’ll take this to the Archmistress myself.', { shot: [[-0.3, 1.5, 2.4], [bp.x + 0.1, 1.55, bp.z + 0.7]] }],
    ['wren', 'Professor, that letter was...', { shot: 'wren' }],
  ]);
  ngale = await grown('nightingale', [-1.4, 0, -7.0, 0.2]);
  await talk([
    ['nightingale', 'Four first-years. In the Great Library. On festival night. With the Restricted Section standing wide open.', { shot: [[-0.9, 1.6, -4.4], [-1.4, 1.55, -7.0]] }],
    [null, 'Everyone jumped. Even Margin.', { shot: 'friends' }],
    ['ada', 'We didn’t open it! It opened by itself! We were only returning a book about semicolons!'],
  ]);
  await walkTo(ngale, -0.3, -12.5, 1.0); await turnTo(ngale, 0.35, 0.5);
  { const chn = room.gate.chain, c0 = chn.position.clone(); tween(1.0, k => { chn.position.set(c0.x - k * 0.3, c0.y + k * 0.95, c0.z + k * 0.75); chn.rotation.z = 0.6 * (1 - k); }); }
  await talk([
    [null, 'Professor Nightingale bent down and picked up the end of the fallen chain. She turned it over in her long fingers.', { shot: [[1.0, 1.4, -10.1], [-0.3, 1.1, -12.6]] }],
    ['nightingale', 'This chain did not break, Miss Finch. It was cut.'],
    [null, 'She looked at the four of them for a long moment. Then she looked, for a much longer moment, at Professor Ashgrove.', { do: () => { S.lookAt(ngale, wren); ngale.userData.A.face = { sad: 0.2, happy: 0 }; setTimeout(() => { S.lookAt(ngale, ash); ngale.userData.A.face = { angry: 0.35, happy: 0 }; }, 1800); } }],
    ['ashgrove', 'Vesper. They are eleven years old. They don’t carry bolt cutters.', { shot: [[-0.3, 1.5, 2.4], [bp.x + 0.1, 1.55, bp.z + 0.7]] }],
    ['nightingale', 'No. They don’t.', { shot: [[0.8, 1.6, -10.3], [-0.3, 1.55, -12.5]], do: () => { S.lookAt(ngale, null); ngale.userData.A.face = null; } }],
  ]);
  vale = await grown('vale', [2.4, 0, 3.2, -2.4]); puff(V3(2.4, 1.2, 3.2), '#c8b0ff', 12, 0.6); FX.chime(523);
  await talk([
    ['vale', 'That will do, both of you.', { shot: [[1.2, 1.6, 1.4], [2.4, 1.6, 3.2]] }],
    [null, 'Nobody had seen the Archmistress arrive. Nobody ever did.'],
    ['vale', 'Thirty points to Starlight Ink, for the bravest visit to this library in ninety years. And ten more for Mister Okoro-Pemberton’s duck.'],
    ['theo', 'Thank you, Archmistress. It was a very good duck.', { shot: 'friends' }],
    ['vale', 'Miss Ashby. A word, before you go.', { shot: [[1.2, 1.6, 1.4], [2.4, 1.6, 3.2]] }],
    ['vale', 'Libraries do not wake up by themselves. Something woke this one. Keep your eyes open, and your spelling sharp.'],
    ['wren', 'Yes, Archmistress.', { shot: 'wren' }],
  ]);
  save(4);
  // back to the shore for the last of the lanterns
  const shore = R.festival;
  await card('Later That Night', 'The Shore of Lake Inkwell', async () => {
    enter('festival'); clearPeople(); S.quill.visible = true; standWren([0.3, 0, -5.4, Math.PI]);
    theo = await kid('theo', [-0.6, 0, -5.2, Math.PI + 0.2]); mibs = await kid('mibs', [1.2, 0, -5.3, Math.PI - 0.2]); ada = await kid('ada', [-1.4, 0, -5.0, Math.PI + 0.3]); toadOn(theo); bringComma();
    shore.rising.forEach(l => { l.position.y = Math.max(l.position.y, 14); }); shore.night(); shot('night', true); music.cue('theme', { fade: 2, from: 34.6 });
  });
  await talk([
    [null, 'By the time they got back down to the shore, the fireworks were over, and the last lanterns were drifting away across the lake.', { shot: 'night' }],
    [null, 'High above them all, five small lanterns were still climbing.'],
    ['theo', 'Is it always going to be like this here?', { shot: [[0.2, 1.3, -8.2], [-0.2, 1.15, -5.2]] }],
    ['mibs', 'I hope so.'],
    ['ada', 'Statistically? Yes.'],
    ['wren', 'Good.'],
    [null, 'And somewhere in the castle behind them, a crossed-out letter was beginning to wake up.', { shot: 'night' }],
  ]);
  await wait(1.4); save(5);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  boss(false);
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 4</div><h2>Next: Quillball</h2>
    <p>A winter match high over Lake Inkwell, and someone has hexed Wren’s quill. Was it Cordelia, or Professor Nightingale? You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch5">Begin Chapter 5</a><a class="btn ghost" href="#hall">Visit the Hall of Echoes</a><button class="btn ghost" id="again">Play Chapter 4 again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('festival'); S.quill.visible = true; standWren(R.festival.spots.wren); shot('wide', true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(3, +jump)); // ?scene=0..3 for testing
music.cue('theme');
const RUN = [sceneFestival, sceneLibrary, sceneBattle, sceneAfter];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 5 ? 'Continue Chapter 4' : 'Begin Chapter 4';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 5 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C4 = { E, R, S, RUN, play };
