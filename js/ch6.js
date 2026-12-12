// Chapter 6: Missing Words.
// Words are vanishing all over Quillmoor, and when a word goes, the thing it names starts to fade: a portrait,
// the floating staircase (with a second-year still standing on it), even Professor Quibble's own name.
// Margin the dragon sniffs out a trail of crossed-out letters, hisses at kind Professor Ashgrove (a clue),
// and leads the friends at midnight to the Silent Door, which knows Wren's name.
// Bee words in the dialogue are wrapped in <b class="bee"> so they show in their own colour.
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeStory, V3, wait } from './story.js?v=30';
import { stairhall } from './rooms3.js?v=14';
import { library } from './rooms4.js?v=9';
import { makeToad, makeDragon } from './creatures.js?v=2';
import { music } from './music.js?v=20';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch6';
const B = w => `<b class="bee">${w}</b>`;   // a bee word, bold and coloured
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 6: <i>Missing Words</i></p>
  <p>Words are disappearing from Quillmoor, and the things they name are starting to fade away with them.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch5">Back to Chapter 5</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const E = makeEngine($('c'));
$('loading').textContent = 'Counting the words...';
const R = { stairhall: stairhall(), library: library() };
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], reginald: ['Sir Reginald', '#c8d870'],
  thimble: ['Professor Thimble', '#c8e4ff'], pemberly: ['Lady Pemberly', '#f0b8d0'], quibble: ['Professor Quibble', '#c8e0ff'], ashgrove: ['Professor Ashgrove', '#f0c890'],
  nightingale: ['Professor Nightingale', '#b8b8c8'], margin: ['Margin', '#9fd8c0'], 'stu-a': ['A second-year', '#9fe0d0'], door: ['The door', '#e4eeff'],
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
  fade() { tone(660, 0, 1.6, 'sine', 0.05, 220); hiss(0, 1.4, 0.05, 3000, 600); },
  groan() { for (let k = 0; k < 8; k++) hiss(k * 0.2, 0.4, 0.06, 160 + Math.random() * 80); tone(60, 0, 2.0, 'sawtooth', 0.03, 45); },
  scream() { tone(900, 0, 0.5, 'triangle', 0.04, 1300); },
  hum() { tone(220, 0, 3.5, 'sine', 0.05); tone(221.5, 0, 3.5, 'sine', 0.05); },
  hiss() { hiss(0, 0.9, 0.12, 3500, 1800); },
  flutter() { for (let k = 0; k < 16; k++) hiss(k * 0.06, 0.05, 0.05, 2600 + Math.random() * 1500); },
  chomp() { tone(300, 0, 0.08, 'square', 0.05, 120); hiss(0.02, 0.08, 0.08, 1800); },
  whisper() { for (let k = 0; k < 3; k++) hiss(k * 0.5, 0.45, 0.05, 2400, 1200); },
  tink() { tone(2400, 0, 0.3, 'triangle', 0.05); tone(3600, 0.04, 0.25, 'sine', 0.03); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- little helpers
const INK_OF = { theo: 'starlight', mibs: 'starlight', ada: 'starlight', 'stu-a': 'tide' };
async function kid(id, spot, parent = null) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry, false, parent, INK_OF[id] ? { ink: INK_OF[id] } : {}); CAST[id] = { p }; return p; }
async function grown(id, spot) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry); CAST[id] = { p }; return p; }
function standWren([x, y, z, ry]) { wren.position.set(x, y, z); wren.rotation.y = ry; wren.userData.A.sit = 0; }
function toadOn(theo) { const t = makeToad(); t.scale.setScalar(0.9); const ry = theo.rotation.y; theo.rotation.y = 0; theo.updateMatrixWorld(true); theo.userData.attach('head', t, V3(0, 0.24, 0)); theo.rotation.y = ry; S.tickers.add(t.tick); S.people.push(t); CAST.reginald = { p: t }; return t; }
function thing(obj, parent) { (parent || S.room.g).add(obj); S.people.push(obj); if (obj.tick) S.tickers.add(obj.tick); return obj; }
const puffTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(220,200,255,0.5)');
function puff(pos, col = '#c8a8ff', n = 10, size = 0.35) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); E.scene.add(s);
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
// a trail of crossed-out letters along a line on the floor; reveal(k) shows the first k of them
function letterTrail(pts, n, y, size = 0.26) {
  const L = 'ABCDEFGHIJKLMNOPRSTUW', g = new THREE.Group(), items = [], curve = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1])));
  for (let i = 0; i < n; i++) { const s = wordSprite(L[(i * 7) % L.length], '#ff6a5a', size), p = curve.getPoint(i / (n - 1));
    s.position.set(p.x + Math.sin(i * 1.7) * 0.2, y, p.z); s.material.opacity = 0; s.userData.ph = i * 0.7; g.add(s); items.push(s); }
  g.tick = (dt, t) => items.forEach(s => { s.position.y = y + Math.sin(t * 2 + s.userData.ph) * 0.04; });
  g.reveal = (k, dur = 0.8) => items.forEach((s, i) => { if (i < k && s.material.opacity === 0) tween(dur, q => { s.material.opacity = q * 0.9; }); });
  return g;
}

let theo, mibs, ada, thim, stu, quib, ash, ngale, margin;

// ================================================================ 1. The staircase that forgot itself
async function sceneStairs() {
  const room = R.stairhall, fly = room.fly, pic = room.pem.g.children[1];
  await card('A Week Later', 'The Grand Staircase', async () => {
    enter('stairhall'); clearPeople(); S.quill.visible = true;
    room.plaque.set('A PORTRAIT OF LADY PEMBERLY'); room.fly.userData.swing = 0; room.door.seam.opacity = 0; room.door.light.intensity = 0;
    room.armors.forEach(a => { a.userData.visor = 0; a.userData.rattle = 0; });
    fly.children.forEach(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 1; } });
    pic.material.transparent = true; pic.material.opacity = 1;
    standWren([-2.2, 0, 4.4, -0.69]);
    theo = await kid('theo', [-3.3, 0, 5.6, 2.36]); toadOn(theo); mibs = await kid('mibs', [-2.1, 0, 5.7, -2.43]); ada = await kid('ada', [-3.4, 0, 4.5, 0.95]);
    thim = await grown('thimble', [-4.6, 0.12, 0.4, Math.PI / 2 + 0.5]);
    stu = await kid('stu-a', [0, 1.01, 1.44, Math.PI], fly);
    CAST.pemberly = { p: room.pemPerson };
    shot('open', true); music.cue('mystery');
  });
  await talk([
    [null, 'All that week, odd little things kept happening at Quillmoor. Odd even for Quillmoor.', { shot: 'open' }],
    [null, 'Words were going missing. A “the” from a history book. An “and” from a song. And nobody could remember what the old wizard in the third-floor painting had been called.'],
    ['theo', 'Look at my essay! Half the words have just gone. Now it says “The ... of the ... is very ...”', { shot: [[-2.85, 1.5, 3.6], [-3.3, 1.2, 5.6]] }],
    ['theo', 'Professor Quibble is going to think it’s a ' + B('hoax') + '. He’s going to think I did it on purpose!'],
    ['ada', 'Mine’s the same. I had three hundred words. Now I have a hundred and twelve. I counted twice.', { shot: [[-1.3, 1.5, 5.05], [-3.4, 1.2, 4.5]] }],
    ['mibs', 'It isn’t only homework. The kitchen cat came up to breakfast this morning, and nobody could remember what it was. Even the cat looked confused.', { shot: [[-4.2, 1.5, 5.0], [-2.1, 1.2, 5.7]] }],
  ]);
  // Lady Pemberly starts to fade
  FX.fade(); room.plaque.set('A ........ OF LADY PEMBERLY');
  tween(2.0, k => { pic.material.opacity = 1 - k * 0.75; });
  await talk([
    ['pemberly', 'Children! Children, HELP! Something is happening to me!', { shot: 'pem' }],
    [null, 'Lady Pemberly was going faint around the edges, like a drawing someone had started to rub out.'],
    ['pemberly', 'A word has been taken off my plaque, and now I can hardly feel my own frame! I am becoming a perfectly ' + B('ghastly') + ' blur!'],
    ['ada', 'Look at the plaque. The word that’s missing is the word for what she IS.', { shot: 'plaque' }],
    ['wren', 'Then let’s give it back.', { shot: [[-2.7, 1.5, 6.5], [-2.2, 1.25, 4.4]] }],
  ]);
  await ask('portrait', 'Spell the missing word back onto the plaque', tries => tries < 2 ? 'Not quite. It’s what a painting of a person is called: <b>por</b>-<b>trait</b>. The second half rhymes with “eight”, but it’s spelled <b>trait</b>.' : 'It’s spelled <b>portrait</b>: p-o-r-t-r-a-i-t.', 'plaque');
  FX.chime(880); room.plaque.set('A PORTRAIT OF LADY PEMBERLY'); puff(V3(-7.85, 1.95, 2.6), '#ffe8a8', 10, 0.3);
  await tween(1.6, k => { pic.material.opacity = 0.25 + k * 0.75; });
  await talk([
    ['pemberly', 'Oh! Oh, I can feel my ears again! You dear, ' + B('charitable') + ' girl. I shall tell everyone about you. I shall tell the vase on the second floor.', { shot: 'pem' }],
    ['thimble', 'Well spelled, Miss Ashby. But I am afraid that was only the beginning.', { shot: [[-3.3, 1.7, 1.6], [-4.6, 1.65, 0.4]] }],
  ]);
  // the floating staircase begins to fade, with a second-year on it
  music.cue('battle'); FX.groan();
  tween(2.4, k => { fly.children.forEach(m => { if (m.isMesh) m.material.opacity = 1 - k * 0.7; }); });
  await talk([
    [null, 'High above them, the floating staircase gave a long, low groan. And then it began to go see-through.', { shot: 'fly' }],
    ['stu-a', 'HELP! The stairs are disappearing! I can see the floor through my SHOES!', { shot: [[2.6, 7.4, 1.4], [4.4, 8.0, -1.8]], do: () => FX.scream() }],
    ['thimble', 'Someone has taken the word STAIRCASE! Miss Ashby, hold it together with every word you have! Five, at least!', { shot: [[-3.3, 1.7, 1.6], [-4.6, 1.65, 0.4]] }],
  ]);
  await castSpell(5, 'Hold the staircase!', { shot: [[0.0, 2.4, 6.0], [4.0, 5.4, -3.2]], weak: m => `The stairs flicker, but a ${m}-word spell can’t hold them. You need <b>5</b> in a row!`,
    onCast: (n, T, ok) => { if (ok) { FX.chime(660); setTimeout(() => { puff(V3(4.4, 7.4, -3.2), '#e8e2ff', 24, 0.9); tween(1.8, k => { fly.children.forEach(m => { if (m.isMesh) m.material.opacity = 0.3 + k * 0.7; }); }); }, 400); } } });
  await wait(2.4); music.cue('mystery');
  await talk([
    [null, 'The staircase went solid again with a satisfied <i>clunk</i>. The second-year sat down on the top step and did not get up for some time.', { shot: 'fly' }],
    ['stu-a', 'I’m never using stairs again. I’m going to live on the ground floor. Forever.', { shot: [[2.6, 7.4, 1.4], [4.4, 8.0, -1.8]] }],
    ['thimble', 'A word is like a nail, children. It holds a thing to the world. Pull out the nail, and the thing forgets how to stay.', { shot: [[-3.3, 1.7, 1.6], [-4.6, 1.65, 0.4]] }],
    ['ada', 'So somebody is going round pulling out nails.', { shot: [[-1.3, 1.5, 5.05], [-3.4, 1.2, 4.5]] }],
    ['thimble', 'Somebody very, very hungry. I have taught Lost Words for four hundred years, Miss Finch, and I have only seen this once before.', { shot: [[-3.3, 1.7, 1.6], [-4.6, 1.65, 0.4]] }],
    ['wren', 'When?', { shot: [[-2.7, 1.5, 6.5], [-2.2, 1.25, 4.4]] }],
    ['thimble', 'The year the door on the third floor was sealed. The one nobody talks about.', { shot: [[-3.3, 1.7, 1.6], [-4.6, 1.65, 0.4]] }],
    [null, 'Up on the third floor, at the end of a cold corridor, the Silent Door said nothing at all. But Wren had a feeling it was listening.', { shot: 'gallery' }],
  ]);
  save(1);
}

// ================================================================ 2. Professor Who?
async function sceneLibrary() {
  const room = R.library; let trail;
  await card('That Afternoon', 'The Great Library', async () => {
    enter('library'); clearPeople(); S.quill.visible = true; NAMES.quibble[0] = 'Professor ...?';
    standWren(room.spots.wren);
    theo = await kid('theo', room.spots.theo); toadOn(theo); mibs = await kid('mibs', room.spots.mibs); ada = await kid('ada', room.spots.ada);
    quib = await grown('quibble', [1.0, 0, 7.9, Math.PI]);
    margin = makeDragon(); margin.scale.setScalar(0.32); margin.position.set(...room.spots.perch); margin.rotation.y = Math.PI * 0.85; thing(margin); CAST.margin = { p: margin };
    trail = letterTrail([[0.4, 6.2], [-1.6, 6.3], [-2.9, 7.4], [-2.6, 10.2], [-1.0, 12.6], [-0.4, 13.8]], 12, 0.22, 0.38); thing(trail);
    shot('open', true); music.cue('home');
  });
  await talk([
    [null, 'The friends went to the library to look up anything at all about missing words. Somebody had got there first.', { shot: 'open' }],
    ['quibble', 'Ah! Students! Splendid. Could one of you help me? I seem to have... mislaid something.', { shot: [[0.4, 1.75, 5.6], [1.0, 1.65, 7.9]] }],
    ['mibs', 'What have you lost, Professor Quibble?', { shot: 'friends' }],
    ['quibble', 'Professor what?', { shot: [[0.4, 1.75, 5.6], [1.0, 1.65, 7.9]], face: ['quibble', { surprised: 0.8 }] }],
    ['mibs', 'Quibble. Your name is Professor Quibble.', { shot: 'friends' }],
    ['quibble', 'Professor... no. No, it’s gone again. It slides right off me, like butter off a hot ' + B('casserole') + '. I have been in here all morning trying to find it.', { shot: [[0.4, 1.75, 5.6], [1.0, 1.65, 7.9]] }],
    ['ada', 'Saying it doesn’t work. It has to be spelled back. Like the portrait.', { shot: 'friends' }],
  ]);
  quib.userData.A.face = null;
  await ask('quibble', 'Spell the professor’s name back', tries => tries < 2 ? 'Not quite. A Q is almost always followed by a <b>u</b>: <b>qu</b>-<b>ib</b>-<b>ble</b>. And there are two b’s!' : 'It’s spelled <b>quibble</b>: q-u-i-b-b-l-e.', [[0.0, 1.6, 4.9], [1.0, 1.6, 7.9]]);
  NAMES.quibble[0] = 'Professor Quibble'; FX.chime(880); puff(V3(1.0, 1.8, 7.9), '#c8e0ff', 12, 0.4);
  await talk([
    ['quibble', 'QUIBBLE! Yes! Barnaby Quibble! Oh, thank goodness. Do you know, it means a small, silly argument? My grandfather was very fond of them.', { shot: [[0.4, 1.75, 5.6], [1.0, 1.65, 7.9]], face: ['quibble', { happy: 1 }] }],
    ['quibble', 'Ten points to Starlight, Miss Ashby. And another ten for not laughing at an old man who forgot his own name.'],
  ]);
  quib.userData.A.face = null;
  // Margin is upset, and she has found something
  margin.userData.S.mode = 'fly'; FX.flutter();
  const p0 = margin.position.clone(), p1 = V3(0.5, 0.5, 6.4);
  await tween(1.4, (k, raw) => { margin.position.lerpVectors(p0, p1, k); margin.position.y += Math.sin(raw * Math.PI) * 0.6; margin.rotation.y = Math.PI * 0.85 - k * Math.PI * 0.85; });
  margin.userData.S.mode = 'walk';
  await talk([
    [null, 'Margin swooped down off her perch and landed on the rug. She was sniffing the floor, very hard, the way a dog sniffs for a buried bone.', { shot: [[-0.8, 1.0, 5.0], [0.5, 0.5, 6.8]] }],
    ['mibs', 'She’s found something. Margin, what is it? Show us.'],
    [null, 'Margin looked at Wren with her golden eyes. Then she pointed her nose at the floor and blew a tiny puff of warm air.'],
  ]);
  await practice(4, 'Light up what Margin found', { onCorrect: n => { trail.reveal(n * 3); FX.tink(); } }, [[1.8, 3.6, 3.2], [-1.6, 0, 9.6]]);
  await wait(1.0);
  await talk([
    [null, 'Letters. Tiny crossed-out letters, glowing faintly red, scattered across the floor like crumbs. They led all the way to the library doors.', { shot: [[1.8, 3.6, 3.2], [-1.6, 0, 9.6]] }],
    ['ada', 'Crumbs. Somebody is eating words, and they’re a messy eater.', { shot: 'friends' }],
    ['theo', 'That is the most ' + B('anarchic') + ' sentence I have ever heard, and I hate it.'],
  ]);
  // Ashgrove comes in, and Margin does not like him one bit
  ash = await grown('ashgrove', [-0.6, 0, 11.6, Math.PI]); music.cue(null, { fade: 2 });
  await walkTo(ash, -2.9, 8.2, 1.0); await walkTo(ash, -1.6, 6.0, 1.0); await turnTo(ash, 1.17, 0.4);
  await talk([
    ['ashgrove', 'Hello, hello! I heard there was a dragon causing trouble. What have you found there, Margin?', { shot: [[-0.3, 1.75, 5.0], [-1.6, 1.6, 6.0]] }],
  ]);
  turnTo(margin, -1.76, 0.3); FX.hiss(); tween(0.5, (k, raw) => { margin.position.y = 0.5 + Math.sin(raw * Math.PI) * 0.25; });
  await talk([
    [null, 'Margin arched her back. Every scale on her body stood up on end. And she hissed at Professor Ashgrove like a kettle about to ' + B('explode') + '.', { shot: [[0.8, 2.6, 3.4], [-0.5, 0.7, 6.3]] }],
    ['mibs', 'Margin! She’s never hissed at anybody. Not even Theo, and Theo once sat on her.', { shot: 'friends' }],
    ['ashgrove', 'Ha! Dragons. No accounting for taste. I expect I smell of ink. Well. I shall leave you to your reading.', { shot: [[-0.3, 1.75, 5.0], [-1.6, 1.6, 6.0]] }],
  ]);
  await walkTo(ash, -2.9, 8.2, 1.0); await walkTo(ash, -0.6, 13.5, 1.0); ash.visible = false;
  await talk([
    [null, 'Professor Ashgrove walked away, whistling. Margin watched him go, all the way to the door, and she did not stop growling until he was gone.', { shot: [[0.6, 1.4, 4.6], [-0.4, 1.0, 12]] }],
    ['wren', 'The letters go out of the library. We have to see where they lead.', { shot: 'wren' }],
    ['ada', 'Tonight. When nobody’s about. This is a terrible idea, and I’m coming.', { shot: 'friends' }],
  ]);
  save(2);
}

// ================================================================ 3. The Silent Door
async function sceneDoor() {
  const room = R.stairhall, GY = room.GY, BZ = room.BZ, DOORSH = [[0.95, GY + 1.5, BZ - 12.5], [0, GY + 1.25, BZ - 14.9]]; let trail, crossed;
  await card('Midnight', 'The Third Floor', async () => {
    enter('stairhall'); clearPeople(); S.quill.visible = true;
    room.door.seam.opacity = 0; room.door.light.intensity = 0; room.fly.userData.swing = 0;
    room.fly.children.forEach(m => { if (m.isMesh && m.material.transparent) m.material.opacity = 1; });
    standWren([0, GY, BZ - 2.2, Math.PI]);
    theo = await kid('theo', [-0.6, GY, BZ - 1.4, Math.PI]); toadOn(theo); mibs = await kid('mibs', [0.65, GY, BZ - 1.5, Math.PI]); ada = await kid('ada', [0.1, GY, BZ - 0.9, Math.PI]);
    margin = makeDragon(); margin.scale.setScalar(0.32); margin.position.set(0.2, GY + 0.05, BZ - 3.0); margin.rotation.y = Math.PI; thing(margin); CAST.margin = { p: margin }; margin.userData.S.mode = 'walk';
    trail = letterTrail([[0.1, BZ - 2.6], [0, BZ - 14.4]], 14, GY + 0.16, 0.32); thing(trail); trail.reveal(14, 0.1);
    shot('corridor', true); music.cue('mystery');
  });
  FX.hum();
  await talk([
    [null, 'The trail of crossed-out letters led out of the library, up the Grand Staircase, and along the cold corridor on the third floor.', { shot: 'corridor' }],
    [null, 'Every one of them ended in the same place. They slipped, one by one, under the door that had no handle and no keyhole.', { shot: 'door' }],
    ['theo', 'I want to say something brave. I can’t think of anything. Reginald, say something brave.', { shot: [[-0.2, GY + 1.25, BZ - 3.6], [-0.6, GY + 1.05, BZ - 1.4]] }],
    ['reginald', 'Rrrib.'],
    ['ada', 'Thank you, Reginald.', { shot: [[0.5, GY + 1.25, BZ - 2.6], [0.1, GY + 1.05, BZ - 0.9]] }],
  ]);
  // walk to the door; Margin goes first, low and growling
  shot([[0.8, GY + 1.6, BZ - 1.8], [0, GY + 1.1, BZ - 10]], false, 0.8);
  const glow = tween(6.5, k => { room.door.seam.opacity = k * 0.9; room.door.light.intensity = k * 1.4; });
  tween(6.5, k => { margin.position.z = BZ - 3.0 - k * 9.6; });
  walkTo(theo, -0.5, BZ - 10.6, 1.35); walkTo(mibs, 0.55, BZ - 10.8, 1.35); walkTo(ada, 0.0, BZ - 10.2, 1.35);
  await walkTo(wren, 0.1, BZ - 11.8, 1.45); await glow; margin.userData.S.mode = 'idle';
  FX.whisper();
  await talk([
    [null, 'The silver line around the door grew brighter with every step Wren took. And then, very softly, the door spoke.', { shot: DOORSH }],
    ['door', '<i>...Keeper...</i>'],
    ['mibs', 'Did that door just TALK?', { shot: [[1.0, GY + 1.35, BZ - 13.0], [0.55, GY + 1.15, BZ - 10.8]] }],
    ['door', '<i>...Keeper... Wren... the hungry one is near... spell me my word...</i>', { shot: DOORSH, do: () => FX.whisper() }],
  ]);
  // the crossed-out letters under the door gather into a word, and Wren mends it
  crossed = wordSprite('LIGHT', '#ff5a4a', 0.42); crossed.position.set(0, GY + 1.3, BZ - 14.0); crossed.material.opacity = 0; thing(crossed);
  trail.children.forEach((s, i) => { const p0 = s.position.clone(); tween(1.6, k => { s.position.lerpVectors(p0, crossed.position, k); s.material.opacity = 0.9 * (1 - k); }); });
  await wait(1.4); tween(0.8, k => { crossed.material.opacity = k; });
  await talk([
    [null, 'All the little crossed-out letters swept up off the floor and gathered in front of the door. They made one word, with a long red line struck right through it.', { shot: [[0.3, GY + 1.4, BZ - 11.6], [0, GY + 1.3, BZ - 14.0]] }],
    ['ada', 'Light. It’s trying to cross out <i>light</i>.', { shot: [[0.5, GY + 1.25, BZ - 12.6], [0.0, GY + 1.1, BZ - 10.2]] }],
    ['wren', 'It’s not having it.', { shot: [[0.5, GY + 1.3, BZ - 13.4], [0.1, GY + 1.2, BZ - 11.8]], face: ['wren', { angry: 0.35 }] }],
  ]);
  wren.userData.A.face = null;
  await ask('light', 'Spell the word back, without the line through it', tries => tries < 2 ? 'Not quite. It has a silent <b>gh</b> in the middle, just like <b>night</b> and <b>bright</b>.' : 'It’s spelled <b>light</b>: l-i-g-h-t.', [[0.3, GY + 1.4, BZ - 11.6], [0, GY + 1.3, BZ - 14.0]]);
  // the word mends and bursts into silver light
  crossed.removeFromParent(); const good = wordSprite('LIGHT', '#bfe4ff', 0.42); good.position.copy(crossed.position); thing(good); FX.chime(988);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = '700 64px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#9ad8ff'; x.shadowBlur = 24; x.fillStyle = '#ffffff'; x.fillText('LIGHT', 256, 66); good.material.map = new THREE.CanvasTexture(c); good.material.map.colorSpace = THREE.SRGBColorSpace; }
  puff(good.position, '#e4eeff', 30, 0.9); tween(1.2, k => { room.door.light.intensity = 1.4 + k * 3; });
  await wait(1.2); tween(1.6, k => { good.material.opacity = 1 - k; room.door.light.intensity = 4.4 - k * 3.6; room.door.seam.opacity = 0.9 - k * 0.5; });
  await talk([
    [null, 'The red line snapped like a thread. The word flashed silver, so bright that everybody had to shut their eyes, and then it sank back into the door.', { shot: DOORSH }],
    ['door', '<i>...thank you, Keeper. Not yet. Not yet. But soon...</i>', { do: () => FX.whisper() }],
    [null, 'And the door went silent again.'],
  ]);
  // Nightingale, of course
  ngale = await grown('nightingale', [0.5, GY, BZ - 1.0, Math.PI]); music.cue('mystery', { fade: 2 });
  turnTo(theo, 0.2, 0.5); turnTo(mibs, -0.2, 0.5); turnTo(ada, 0, 0.5);
  walkTo(wren, 0.7, BZ - 9.8, 0.8).then(() => turnTo(wren, 0, 0.4));
  await walkTo(ngale, 0.3, BZ - 8.4, 1.0);
  await talk([
    ['nightingale', 'Out of bed. On the third floor. At midnight. With a dragon.', { shot: [[0.0, GY + 1.65, BZ - 10.0], [0.3, GY + 1.55, BZ - 8.4]] }],
    [null, 'Everyone jumped. Even Margin.', { shot: [[0.4, GY + 1.2, BZ - 7.2], [0.1, GY + 1.0, BZ - 11.2]] }],
    ['nightingale', 'What did it say to you, Miss Ashby?', { shot: [[0.0, GY + 1.65, BZ - 10.0], [0.3, GY + 1.55, BZ - 8.4]] }],
    ['wren', 'It... it called me Keeper.', { shot: [[0.6, GY + 1.35, BZ - 8.8], [0.7, GY + 1.2, BZ - 9.8]] }],
    [null, 'For one moment, Professor Nightingale did not look cross at all. She looked frightened.', { shot: [[0.0, GY + 1.65, BZ - 10.0], [0.3, GY + 1.55, BZ - 8.4]] }],
    ['nightingale', 'So it has started.'],
    ['ada', 'What has started? Professor, what is behind that door?', { shot: [[-0.3, GY + 1.35, BZ - 8.8], [0.0, GY + 1.15, BZ - 10.2]] }],
    ['nightingale', 'Detention. All four of you. Friday night, with Professor Brack, in the Midnight Forest.', { shot: [[0.0, GY + 1.65, BZ - 10.0], [0.3, GY + 1.55, BZ - 8.4]] }],
    ['theo', 'The FOREST? At NIGHT? Isn’t that a bit ' + B('reckless') + '? For a punishment?', { shot: [[-0.1, GY + 1.3, BZ - 8.6], [-0.5, GY + 1.1, BZ - 10.6]] }],
    ['nightingale', 'It is the safest place I can think of for you, Mister Okoro-Pemberton. Which should tell you something. Bed. Now.', { shot: [[0.0, GY + 1.65, BZ - 10.0], [0.3, GY + 1.55, BZ - 8.4]] }],
  ]);
  walkTo(theo, -0.4, BZ + 1.5, 1.0); walkTo(mibs, 0.4, BZ + 1.5, 1.0); walkTo(ada, 0.1, BZ + 1.8, 1.0); walkTo(ngale, 0.6, BZ + 1.0, 1.0);
  tween(3, k => { margin.position.z = BZ - 12.6 + k * 10; });
  shot([[0.8, GY + 1.6, BZ - 1.8], [0, GY + 1.1, BZ - 10]], false, 1.0); await walkTo(wren, 0, BZ - 2.4, 0.9); await turnTo(wren, 0, 0.6);
  await talk([
    [null, 'At the end of the corridor, Wren looked back one last time.', { shot: 'door' }],
    [null, 'Behind the Silent Door, something very old turned over in its sleep. And somewhere in the castle, something very hungry licked its lips.', { do: () => { tween(1.5, (k, r) => { room.door.seam.opacity = 0.4 + Math.sin(r * Math.PI) * 0.4; }); FX.hum(); } }],
  ]);
  await wait(1.6); save(3);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 6</div><h2>Next: The Midnight Forest</h2>
    <p>A detention in the forest at night, a glimmerfox with silver eyes, and a memory of someone Wren never got to meet. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch7">Begin Chapter 7</a><a class="btn ghost" href="#hall">Visit the Hall of Echoes</a><button class="btn ghost" id="again">Play Chapter 6 again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('stairhall'); S.quill.visible = true; standWren([0, 0, 6.6, Math.PI]); shot('open', true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(2, +jump)); // ?scene=0..2 for testing
music.cue('theme');
const RUN = [sceneStairs, sceneLibrary, sceneDoor];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 3 ? 'Continue Chapter 6' : 'Begin Chapter 6';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 3 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C6 = { E, R, S, RUN, play };
