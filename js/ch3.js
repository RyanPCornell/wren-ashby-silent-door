// Chapter 3: First Classes.
// Spellcraft with Professor Quibble (Theo's homophone knight, Wren floats the tea set), Greenwords in the
// Glasshouse (a whisperbloom that learns her name), a disastrous first Quillcraft flight that ends in a
// haystack, Beastlore with the inkpups (one of them chooses Wren), and an evening exploring the Grand
// Staircase on foot: people to talk to, three side quests, and a door on the third floor with no handle.
import { seatOn } from './seat.js?v=24';
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { makeStory, V3, wait } from './story.js?v=34';
import { buildRooms3, makeKnight } from './rooms3.js?v=13';
import { makeToad, makeInkpup, makeSnickerwing } from './creatures.js?v=2';
import { SND } from './props.js?v=1';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch3';
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 3: <i>First Classes</i></p>
  <p>Spellcraft, Greenwords, a first flight on a giant quill, a crate of inkpups, and a castle with far too many staircases to explore.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch2">Back to Chapter 2</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const css = document.createElement('style');
css.textContent = `
  #choice { position: fixed; left: 50%; bottom: max(120px, calc(env(safe-area-inset-bottom) + 110px)); transform: translateX(-50%); z-index: 9; display: none; gap: 14px; }
  #choice.show { display: flex; } #choice .btn { min-width: 220px; }
  #quests { position: fixed; right: max(16px, env(safe-area-inset-right)); top: max(16px, env(safe-area-inset-top)); z-index: 6; display: none; font: 600 15px 'Cinzel', serif; color: var(--parch);
    background: rgba(20,14,36,.8); border: 1px solid rgba(232,196,106,.45); border-radius: 14px; padding: 10px 16px; line-height: 1.55; }
  #quests b { color: var(--gold); } #quests .q { font: 15px Georgia, serif; opacity: .9; } #quests .q.done { opacity: .55; text-decoration: line-through; }
  body.roam #quests { display: block; } body.talking #quests, body.spelling #quests { display: none; }`;
document.head.appendChild(css);
const choiceBox = document.createElement('div'); choiceBox.id = 'choice'; document.body.appendChild(choiceBox);
const questBox = document.createElement('div'); questBox.id = 'quests'; document.body.appendChild(questBox);
function choose(opts) { return new Promise(res => { choiceBox.innerHTML = ''; opts.forEach((o, i) => { const b = document.createElement('button'); b.className = 'btn' + (i ? ' ghost' : ''); b.textContent = o; b.onclick = e => { e.stopPropagation(); choiceBox.classList.remove('show'); res(i); }; choiceBox.appendChild(b); }); choiceBox.classList.add('show'); }); }

const E = makeEngine($('c'));
$('loading').textContent = 'Sharpening the quills...';
const R = buildRooms3();
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], cordelia: ['Cordelia', '#ff8a9a'], reginald: ['Sir Reginald', '#c8d870'],
  quibble: ['Professor Quibble', '#ffd08a'], fern: ['Professor Fernhollow', '#a8e89a'], wexley: ['Coach Wexley', '#9fd0ff'], brack: ['Hilda Brack', '#e8c098'],
  thimble: ['Professor Thimble', '#c8e4ff'], pemberly: ['Lady Pemberly', '#f0b8d0'], nightingale: ['Professor Nightingale', '#b8b8c8'], knight: ['The tiny knight', '#d8d8e8'], comma: ['Comma', '#b8a8ff'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, shot, person, clearPeople, walkTo, turnTo, tween, castSpell, practice, ask, cam } = S;
E.bloom.threshold = 0.9;
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; wren.rotation.set(0, 0, 0); E.scene.fog = null; });
const headMark = new THREE.Object3D(); headMark.position.y = 1.0; wren.add(headMark);

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500, sweep) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(hz, a.currentTime + t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + t0 + dur);
  const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  croak() { tone(140, 0, 0.18, 'sawtooth', 0.06, 90); tone(120, 0.22, 0.22, 'sawtooth', 0.06, 80); },
  poof() { hiss(0, 0.5, 0.1, 2000); tone(600, 0, 0.3, 'sine', 0.05, 1200); },
  chalk() { hiss(0, 0.12, 0.05, 4200); hiss(0.14, 0.1, 0.04, 3800); },
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  clink() { tone(2600, 0, 0.25, 'sine', 0.04); tone(3400, 0.06, 0.2, 'sine', 0.03); },
  snap() { hiss(0, 0.06, 0.15, 3000); tone(300, 0, 0.08, 'square', 0.04, 120); },
  whistle() { for (let k = 0; k < 3; k++) tone(2900, k * 0.09, 0.08, 'square', 0.025); tone(2900, 0.3, 0.45, 'square', 0.025); },
  whoosh(d = 1.2) { hiss(0, d, 0.14, 400, 2400); },
  whump() { tone(80, 0, 0.5, 'sine', 0.2, 45); hiss(0, 0.6, 0.12, 700); },
  sneeze() { hiss(0, 0.12, 0.06, 1200); hiss(0.45, 0.35, 0.16, 2500, 900); },
  yip(k = 0) { tone(900 + k * 60, 0, 0.12, 'triangle', 0.05, 1400 + k * 60); },
  giggle() { for (let k = 0; k < 7; k++) tone(1500 + Math.random() * 700, k * 0.07, 0.06, 'triangle', 0.025); },
  rattle() { for (let k = 0; k < 8; k++) hiss(k * 0.05, 0.04, 0.05, 5000); },
  bong(n = 8) { for (let k = 0; k < n; k++) { tone(196, k * 0.6, 1.6, 'sine', 0.12); tone(392, k * 0.6, 1.0, 'triangle', 0.035); } },
  grind() { for (let k = 0; k < 14; k++) hiss(k * 0.22, 0.4, 0.06, 180 + Math.random() * 80); tone(55, 0, 3.0, 'sawtooth', 0.025, 50); },
  hum() { tone(220, 0, 3.5, 'sine', 0.05); tone(221.5, 0, 3.5, 'sine', 0.05); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- little helpers
const INK_OF = { theo: 'starlight', mibs: 'starlight', ada: 'starlight', cordelia: 'ember', 'stu-a': 'moss', 'stu-b': 'tide', 'stu-c': 'moss', 'stu-d': 'ember' };
async function kid(id, spot, sit = false) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry, sit, null, INK_OF[id] ? { ink: INK_OF[id] } : {}); if (sit) sitAt(p, spot); CAST[id] = { p }; return p; }
async function grown(id, spot, name = id) { const [x, y, z, ry] = spot; const p = await person(id, [x, y, z], ry); CAST[name] = { p }; return p; }
const sitAt = (p, [x, , z, ry]) => seatOn(p, x, z, 0.5, ry, { back: 0.02 });   // classroom stools
function seatWren(spot) { sitAt(wren, spot); }
function standWren([x, y, z, ry]) { wren.position.set(x, y, z); wren.rotation.y = ry; wren.userData.A.sit = 0; }
function toadOn(theo) { const t = makeToad(); t.scale.setScalar(0.9); const ry = theo.rotation.y; theo.rotation.y = 0; theo.updateMatrixWorld(true); theo.userData.attach('head', t, V3(0, 0.24, 0)); theo.rotation.y = ry; S.tickers.add(t.tick); S.people.push(t); CAST.reginald = { p: t }; return t; }
function thing(obj, parent) { (parent || S.room.g).add(obj); S.people.push(obj); if (obj.tick) S.tickers.add(obj.tick); return obj; }
function followWren(off = [0.9, 0.35, -2.4], rate = 1.2) { cam.follow = headMark; cam.followOff.set(...off); cam.rate = rate; cam.yaw = cam.pitch = 0; }
// a burst of soft glowing puffs (magic smoke)
const puffTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(220,200,255,0.5)');
function puff(pos, col = '#c8a8ff', n = 10, size = 0.35) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); E.scene.add(s);
    const v = V3((Math.random() - 0.5) * 1.2, Math.random() * 0.9, (Math.random() - 0.5) * 1.2);
    tween(0.9 + Math.random() * 0.4, (k2, raw) => { s.position.addScaledVector(v, 0.016); const sc = size * (0.4 + raw * 1.2); s.scale.set(sc, sc, 1); s.material.opacity = 1 - raw; }).then(() => { E.scene.remove(s); s.material.dispose(); });
  }
}
function worldPos(o) { const v = new THREE.Vector3(); o.getWorldPosition(v); return v; }

// ================================================================ 1. Spellcraft
let teaFloat = null;
function resetTea() {
  const tea = R.spellcraft.tea; if (teaFloat) { S.extra.delete(teaFloat); teaFloat = null; }
  tea.userData.pieces.forEach(p => { tea.add(p); p.position.copy(p.userData.home); p.rotation.set(0, 0, 0); });
}
async function floatTea() {
  const room = R.spellcraft, tea = room.tea, to = V3(...room.spots.teaTo);
  const ps = tea.userData.pieces, starts = ps.map(p => { room.g.attach(p); return p.position.clone(); });
  const ends = ps.map((p, i) => to.clone().add(V3(Math.cos(i / ps.length * Math.PI * 2) * 0.5, Math.sin(i * 1.7) * 0.08, Math.sin(i / ps.length * Math.PI * 2) * 0.5)));
  SND.magic();
  await Promise.all(ps.map((p, i) => wait(i * 0.25).then(() => tween(3.2, k => { p.position.lerpVectors(starts[i], ends[i], k); p.position.y += Math.sin(Math.PI * k) * 1.1; p.rotation.y = k * Math.PI * 2; }))));
  FX.clink();
  teaFloat = (dt, t) => ps.forEach((p, i) => { const a = i / ps.length * Math.PI * 2 + t * 0.4; p.position.set(to.x + Math.cos(a) * 0.5, to.y + Math.sin(t * 1.5 + i) * 0.05, to.z + Math.sin(a) * 0.5); p.rotation.y = -a; });
  S.extra.add(teaFloat);
}
function hopTea() { const ps = R.spellcraft.tea.userData.pieces; FX.clink(); ps.forEach((p, i) => { const h = p.userData.home.clone(); tween(0.7, (k, raw) => { p.position.copy(h); p.position.y += Math.abs(Math.sin(raw * Math.PI * 3)) * 0.06 * (1 - raw); p.rotation.z = Math.sin(raw * 30 + i) * 0.1 * (1 - raw); }); }); }

async function sceneSpellcraft() {
  music.cue('theme');
  const room = R.spellcraft; let theo, knight;
  await card('Monday Morning', 'Spellcraft, in the West Tower', async () => {
    enter('spellcraft'); clearPeople(); S.quill.visible = true; room.board.clear(); resetTea();
    seatWren(room.spots.wren);
    for (const id of ['theo', 'mibs', 'ada', 'cordelia', 'stu-a', 'stu-b', 'stu-d']) await kid(id, room.spots[id], true);
    theo = CAST.theo.p; toadOn(theo);
    await grown('quibble', room.spots.quibble);
    shot('open', true);
  });
  await talk([
    [null, 'Professor Barnaby Quibble had enormous eyebrows, a very small hat, and a scorch mark on the ceiling directly above his desk.'],
    ['quibble', 'Good morning, first-years! Welcome to Spellcraft! Some of you have cast a spell already. Some of you have cast one by accident. A few of you have cast one on a little brother. We will not be naming names.', { shot: 'quibble' }],
    ['quibble', 'Rule one: magic hears a word exactly as you spell it. Rule two: spell four words in a row, all of them right, and the words become a spell.'],
    ['ada', 'Rule three: the more words in the chain, the stronger the spell. Page one of the rulebook.', { shot: 'row' }],
    ['quibble', 'Thank you, Miss Finch. Rule four: please do not read ahead in the rulebook. It spoils the ending.', { shot: 'quibble' }],
    ['quibble', 'Let us start small. Mr. Okoro-Pemberton! A little night-light for your toad, if you please.'],
    ['theo', 'Okay. Okay. A little light, for the night. I can do that. Probably.', { shot: 'theo', face: ['theo', { surprised: 0.4 }] }],
  ]);
  // Theo casts; a tiny knight appears instead
  theo.userData.A.cast = 1.4; await wait(0.9);
  const desk = V3(-1.55, 0.83, -1.0); FX.poof(); puff(desk.clone().add(V3(0, 0.15, 0)), '#c8a8ff', 14, 0.4); shot('desk');
  knight = makeKnight(); knight.position.copy(desk); knight.rotation.y = -Math.PI / 2; thing(knight); CAST.knight = { p: knight };
  await talk([
    [null, 'There was a pop and a puff of purple smoke. When it cleared, there was no night-light on Theo’s desk.', { shot: 'desk' }],
    [null, 'There was, however, a knight. A very small one, in very shiny armor.'],
  ]);
  knight.userData.S.mode = 'walk'; await tween(1.8, k => { knight.position.x = desk.x - k * 0.62; }); knight.userData.S.mode = 'idle';
  await turnTo(knight, 0, 0.4); await tween(0.5, k => { knight.userData.bow = k; }); FX.clink();
  await talk([
    ['knight', 'Sir! At your service, sir!', { shot: 'desk' }],
    ['theo', 'I said night-light! A light! For the NIGHT!', { shot: 'theo' }],
    ['quibble', 'And your magic heard <i>knight</i>, with a K. Homophones, Mr. Okoro-Pemberton: the same sound, a different spelling. Magic only knows which one you mean if you spell it.', { shot: 'quibble' }],
    ['mibs', 'He’s SO tiny. Can we keep him?', { shot: 'row', face: ['mibs', { happy: 1 }] }],
    ['reginald', 'Croak.', { shot: 'theo', do: () => FX.croak() }],
    ['theo', 'Sir Reginald says he has always wanted a squire.', { face: ['theo', { happy: 0.8, surprised: 0 }] }],
    ['quibble', 'Splendid. Now then. Miss Ashby!', { shot: 'quibble', do: () => tween(0.4, k => { knight.userData.bow = 1 - k; }) }],
    ['quibble', 'My tea is at the back of the room, and I am far too comfortable to go and get it. A <b>Glow</b>, please: five words in a row, and bring me the whole tea set. Gently!'],
    ['cordelia', 'Five? I did seven on my first try.', { shot: 'cordelia' }],
    ['ada', 'You did seven on your first try at <i>breakfast</i>. I was sitting next to you.', { shot: 'row' }],
  ]);
  wren.userData.A.face = null;
  await castSpell(5, 'Float the tea set', {
    shot: 'spell',
    onCorrect: (n, word) => { room.board.add(word); FX.chalk(); },
    onCast: (n, T, ok) => { if (ok) setTimeout(() => { shot('tea', false, 1.0); floatTea(); }, 700); else setTimeout(hopTea, 600); },
    weak: m => `A ${m}-word Spark! The teacups rattle and hop, but they stay put. Tea needs a <b>Glow</b>: 5 in a row!`,
  });
  await wait(4.2);
  await talk([
    [null, 'The whole tea set rose off the cabinet, sailed over the class in a slow and careful line, and settled into a ring around Professor Quibble.', { shot: 'quibble' }],
    ['quibble', 'Oh, very nice. Very gentle. Not one drop spilled! Everyone, look: that is a <b>Glow</b>.'],
    ['quibble', 'And look at the board. The chalk always writes down a good spell. It likes to keep notes.', { shot: 'board' }],
    ['quibble', 'Ten points to Starlight Ink, Miss Ashby!', { shot: 'quibble', do: () => { FX.chime(988); } }],
  ]);
  const pot = R.spellcraft.tea.userData.pieces[0]; puff(worldPos(pot).add(V3(0, 0.12, 0)), '#888888', 8, 0.3); FX.poof();
  await talk([
    [null, 'Professor Quibble poured himself a cup. The teapot gave a small cough of smoke.', { shot: 'quibble' }],
    ['quibble', 'Ah. That will be the sugar. It comes from the Ember greenhouse. Very slightly flammable.'],
    [null, 'Above his desk, the scorch mark on the ceiling got a tiny bit bigger.', { shot: [[1.6, 2.2, -1.2], [2.6, 5.1, -3.3]] }],
  ]);
  save(1);
}

// ================================================================ 2. Greenwords
async function sceneGreenwords() {
  music.cue('home');
  const room = R.greenhouse; let mibs;
  await card('Monday Afternoon', 'Greenwords, in the Glasshouse', async () => {
    enter('greenhouse'); clearPeople(); S.quill.visible = true;
    Object.values(room.blooms).forEach(b => b.userData.set(0));
    standWren(room.spots.wren);
    for (const id of ['theo', 'mibs', 'ada', 'cordelia']) await kid(id, room.spots[id]);
    mibs = CAST.mibs.p; toadOn(CAST.theo.p);
    await grown('fernhollow', room.spots.fern, 'fern');
    shot('open', true);
  });
  await talk([
    [null, 'The Glasshouse was warm and green and smelled like rain. Every plant in it was listening.'],
    ['fern', 'Welcome, welcome! Mind the snapdragon. And please, everyone, keep your voices kind. Plants grow for good words.', { shot: 'fern' }],
    ['fern', 'Speak to them sharply and they sulk. That is Gerald. In nineteen eighty-seven, somebody called him <i>leafy</i> in a sarcastic voice. He has not forgiven anyone.', { shot: 'gerald' }],
    ['mibs', 'Hi, Gerald. You look very handsome today.', { shot: 'mibs', face: ['mibs', { happy: 1 }] }],
    [null, 'One of Gerald’s leaves lifted, just a little.', { shot: 'gerald' }],
    ['mibs', 'And who is THIS little guy?', { shot: 'snap' }],
  ]);
  room.snap.userData.snap(); FX.snap(); setTimeout(FX.snap, 160); setTimeout(FX.snap, 320);
  await talk([
    [null, '<b>SNAP.</b>', { shot: 'snap' }],
    ['mibs', 'He LIKES me!', { shot: 'mibs', face: ['mibs', { happy: 1, surprised: 0.4 }] }],
    ['fern', 'He likes your <i>fingers</i>, dear. That is not quite the same thing.', { shot: 'fern' }],
    ['fern', 'Today, each of you will wake a whisperbloom. Every word you spell gives it a little more courage. Keep going, and it will flower.'],
    ['fern', 'Miss Ashby, would you start us off? Nice and steady.'],
  ]);
  mibs.userData.A.face = null;
  await practice(6, 'Grow the whisperbloom', { onCorrect: n => { room.blooms.wren.userData.set(n / 6); SND.magic && n === 6 && SND.magic(); } }, 'bloom');
  await wait(1.6);
  // the others grow too, some more than others
  room.blooms.cordelia.userData.set(1); room.blooms.ada.userData.set(0.75); room.blooms.mibs.userData.set(0.6); room.blooms.theo.userData.set(0.22);
  FX.chime(660);
  await talk([
    [null, 'The whisperbloom opened six silver-violet petals, and it began, very softly, to hum.', { shot: 'bloom' }],
    ['wren', 'It’s saying something.', { shot: 'wren', face: ['wren', { surprised: 0.6, happy: 0.5 }] }],
    [null, '<i>Wren... Wren... Wren...</i>', { shot: 'bloom' }],
    ['fern', 'Well! They don’t usually learn names until the second year. It must like you a great deal.', { shot: 'fern' }],
    ['cordelia', 'Mine flowered first.', { shot: 'cordelia' }],
    ['wren', 'It’s not a race.', { shot: 'wren', face: ['wren', { happy: 0.2 }] }],
    ['cordelia', 'Everything is a race, Ashby. You just haven’t noticed yet.', { shot: 'cordelia' }],
    ['theo', 'Mine has one leaf. I’m very proud of it.', { shot: [[-2.55, 1.42, -1.6], [-2.4, 1.1, 0.12]] }],
    ['fern', 'As you should be, Mr. Okoro-Pemberton. One leaf is how every forest starts.', { shot: 'fern' }],
  ]);
  wren.userData.A.face = null; save(2);
}

// ================================================================ 3. Quillcraft
const flyers = new Set();
S.extra.add((dt, t) => flyers.forEach(f => f(dt, t)));
// ride a quill along a curve; the quill points its nib (-z) along the way and banks into turns
function flyAlong(q, pts, dur, o = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), up = V3(0, 1, 0);
  return new Promise(res => { let t = 0, lastTan = curve.getTangent(0);
    const f = dt => { t += dt; const k = Math.min(1, t / dur), e = o.ease ? k * k * (3 - 2 * k) : k, p = curve.getPoint(e), tan = curve.getTangent(Math.min(0.999, e));
      q.position.copy(p); const m = new THREE.Matrix4().lookAt(p.clone().sub(tan), p, up); q.quaternion.setFromRotationMatrix(m);
      const turn = lastTan.clone().cross(tan).y; q.rotateZ(THREE.MathUtils.clamp(turn * 60, -0.6, 0.6)); lastTan = tan;
      if (k >= 1) { flyers.delete(f); res(); } };
    flyers.add(f); });
}
function mount(p, q) { q.add(p); p.position.set(0, -0.12, 0.25); p.rotation.set(0, Math.PI, 0); p.userData.A.sit = 1; }
function quillHome(q, i) { q.position.set(-4.5 + i * 1.5, 0.62, 1.4); q.rotation.set(0, 0, 0); }

async function sceneQuillcraft() {
  music.cue('journey');
  const room = R.grounds; let coach, cord;
  await card('Tuesday', 'Quillcraft, on the South Lawn', async () => {
    enter('grounds'); clearPeople(); S.quill.visible = true;
    room.quills.forEach(quillHome); room.hay.scale.set(1.1, 0.75, 1.0);
    standWren(room.spots.wren);
    for (const id of ['theo', 'mibs', 'ada', 'cordelia']) await kid(id, room.spots[id]);
    toadOn(CAST.theo.p); cord = CAST.cordelia.p;
    coach = await grown('wexley', room.spots.coach);
    shot('open', true);
  });
  FX.whistle();
  await talk([
    [null, 'The practice quills lay in a row on the lawn. Every one of them was longer than Wren was tall, and every one of them was twitching.'],
    ['wexley', 'Quills down, feathers up! Welcome to Quillcraft. Three rules. Rule one: hold on.', { shot: 'coach' }],
    ['wexley', 'Rule two: HOLD ON. Rule three: you don’t steer a quill with your hands. You steer it with words, and with how you feel.'],
    ['wexley', 'Thorne! Show them how it’s done.'],
    ['cordelia', 'Gladly.', { shot: [[2.4, 1.3, 2.3], [3.0, 1.05, 3.3]] }],
  ]);
  // Cordelia's perfect flight
  const cq = room.quills[5]; await walkTo(cord, 3.0, 2.0, 1.0); mount(cord, cq); await wait(0.3);
  const cm = new THREE.Object3D(); cm.position.y = 0.9; cord.add(cm); cam.follow = cm; cam.followOff.set(-2.6, 0.9, 3.4); cam.rate = 6; cam.yaw = cam.pitch = 0; FX.whoosh(2);
  await flyAlong(cq, [[3, 0.62, 1.4], [3, 1.4, -0.8], [2, 5.5, -9], [0, 10.6, -18], [-1.5, 11, -23], [-6, 9, -20], [-5, 5, -9], [-1, 2, -1], [3, 0.62, 1.4]], 9.5, { ease: true });
  quillHome(cq, 5); cord.remove(cm); FX.chime(880);
  await talk([
    [null, 'Cordelia shot straight through the middle hoop, swooped round the back of the pitch, and landed exactly where she had started.', { shot: 'line' }],
    ['theo', 'She’s showing off.', { shot: 'friends' }],
    ['mibs', 'She’s really GOOD at showing off.'],
    ['wexley', 'Lovely. Ashby! Your turn. Sit, hold on, and say <i>up</i>. Gently. A quill can hear how you feel.', { shot: 'coach' }],
    ['wren', 'Gently. Gently. I can do gently.', { shot: 'wren', face: ['wren', { surprised: 0.3 }] }],
  ]);
  cord.removeFromParent(); room.g.add(cord); cord.position.set(3.0, 0, 2.2); cord.rotation.set(0, Math.PI, 0); cord.userData.A.sit = 0;
  const q = room.quills[3]; await walkTo(wren, 0.0, 2.0, 0.9); mount(wren, q); await wait(0.4);
  await talk([['wren', '...up?', { shot: [[1.2, 1.1, 2.8], [0, 0.9, 1.4]] }]]);
  // the quill hears how she feels, which is "very, very excited"
  FX.whoosh(1.6); followWren([2.4, 0.8, 3.2], 7);
  const HOV = V3(7.6, 7.2, -0.6);
  await flyAlong(q, [[0, 0.62, 1.4], [0, 1.4, 0.4], [0.6, 5.5, -6], [-4, 9.5, -14], [0, 11.6, -20], [6, 10, -15], [10, 8.5, -6], [HOV.x + 2, HOV.y, HOV.z]], 6.0);
  // a wobbly holding circle while Wren spells
  let hov = true, wob = 1; const hover = (dt, t) => { if (!hov) return; const a = t * 1.3; q.position.set(HOV.x + Math.cos(a) * 2 * wob, HOV.y + Math.sin(t * 5) * 0.35 * wob, HOV.z + Math.sin(a) * 2 * wob);
    const m = new THREE.Matrix4().lookAt(q.position.clone().add(V3(Math.sin(a), 0, -Math.cos(a))), q.position, V3(0, 1, 0)); q.quaternion.setFromRotationMatrix(m); q.rotateZ(Math.sin(t * 7) * 0.35 * wob); q.rotateX(Math.sin(t * 4.3) * 0.25 * wob); };
  flyers.add(hover);
  await talk([
    ['ada', 'Her ink turned black on Friday. I think her magic is... loud.', { shot: 'friends' }],
    ['wexley', 'Spell, Ashby! Four words, as steady as you can! <b>STEADY!</b>', { shot: 'coach', do: () => FX.whistle() }],
  ]);
  followWren([2.2, 0.6, 2.6], 5);
  await castSpell(4, 'Steady the quill!', { shot: false, onCast: (n, T, ok) => { if (ok) setTimeout(() => { tween(1.2, k => { wob = 1 - k; }); }, 400); } });
  await wait(2.0);
  // it is very, very steady. It stops dead, tips its nib, and Wren slides off
  hov = false; flyers.delete(hover); const here = q.position.clone();
  await talk([[null, 'The quill stopped dead in the air. Perfectly still. Perfectly steady. Perfectly upside... no. Just tilted. Very, very tilted.', { shot: [[here.x - 3.2, here.y - 1.2, here.z + 3.2], [here.x, here.y, here.z]] }]]);
  await tween(1.0, k => { q.rotation.x = -k * 0.9; });
  const wp = worldPos(wren); E.scene.attach(wren); wren.rotation.set(0, wren.rotation.y, 0); wren.userData.A.sit = 0; FX.whoosh(1.0);
  shot([[4.4, 2.2, 3.4], [7.6, 1.8, -0.6]], false, 2.0);
  await tween(1.0, (k, raw) => { wren.position.set(wp.x + (7.6 - wp.x) * raw, wp.y + (0.5 - wp.y) * raw * raw, wp.z + (-0.6 - wp.z) * raw); wren.rotation.x = raw * 0.6; });
  FX.whump(); puff(V3(7.6, 0.9, -0.6), '#e8c860', 16, 0.5);
  await tween(0.5, (k, raw) => { R.grounds.hay.scale.set(1.1 + Math.sin(raw * Math.PI) * 0.15, 0.75 - Math.sin(raw * Math.PI) * 0.18, 1.0 + Math.sin(raw * Math.PI) * 0.12); });
  wren.rotation.x = 0; q.rotation.set(0, 0, 0);
  tween(3, k => { q.position.lerpVectors(here, V3(6.2, 0.4, 0.8), k); });
  await talk([
    [null, 'Wren landed in the haystack with an enormous <b>WHUMP</b>.', { shot: 'hay' }],
    ['wexley', 'Well. That was... certainly steady.', { shot: 'coach' }],
    ['theo', 'Wren! Are you alive?! Say something!', { shot: 'friends' }],
    ['wren', 'I’m okay! I think I steadied it a little bit too much!', { shot: 'hay' }],
  ]);
  save(3);
}

// ================================================================ 4. Beastlore
async function sceneBeastlore() {
  music.cue('home');
  const room = R.grounds, P = room.P; let brack; const pups = [];
  const PEN = [[10.6, 0, 0.9, 0.4], [10.0, 0, 1.4, 0.3], [11.2, 0, 0.5, 0.2]];
  await card('A Little Later', 'Beastlore, at the Paddock', async () => {
    enter('grounds'); clearPeople(); S.quill.visible = true; room.quills.forEach(quillHome); room.quills[3].position.set(6.2, 0.4, 0.8); room.hay.scale.set(1.1, 0.75, 1.0);
    room.crate.lid.rotation.x = 0;
    standWren([11.6, 0, 1.6, 0.25]);
    const ids = ['theo', 'mibs', 'ada']; for (let i = 0; i < 3; i++) await kid(ids[i], PEN[i]);
    toadOn(CAST.theo.p);
    brack = await grown('brack', [13.0, 0, 1.2, -0.9]);
    const cols = ['#14142e', '#1a2a4a', '#2a1436', '#101a2a', '#24183a', '#1c1430'];
    for (let k = 0; k < 6; k++) { const p = makeInkpup(cols[k]); p.position.set(13.2 + (k % 3 - 1) * 0.22, 0.05, 2.8 + (k > 2 ? 0.12 : -0.12)); p.rotation.y = -0.4; p.scale.setScalar(k === 5 ? 0.85 : 1.1); p.visible = false; thing(p); pups.push(p); }
    { const star = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); star.position.set(0, 0.36, 0.2); star.rotation.x = -0.6; pups[5].add(star); }
    shot('brack', true);
  });
  await talk([
    ['brack', 'Well, now! Most students come to Beastlore along the path. You’re the first I’ve ever had arrive by sky.', { shot: 'brack' }],
    ['brack', 'Hilda Brack, pleased to meet you. Pull that straw out of your hair, love, and come and meet the babies.'],
  ]);
  // the crate lid lifts a crack and six inky noses peek out
  shot('crate', false, 1.0); pups.forEach(p => { p.visible = true; p.position.y = 0.3; }); await tween(0.8, k => { room.crate.lid.rotation.x = -k * 0.5; }); FX.yip(0); setTimeout(() => FX.yip(3), 250);
  await talk([
    ['brack', 'Inkpups! Every one of them was born from a spilled inkwell. Friendly as anything, and messy as you like.', { shot: 'crate' }],
    ['brack', 'Now, whatever you do, don’t make any sudden...', { shot: 'brack' }],
    ['theo', 'Ah... AH...', { shot: [[10.9, 1.25, 2.4], [10.6, 1.05, 0.9]], face: ['theo', { surprised: 1 }] }],
    ['theo', 'AH-CHOO!', { do: () => FX.sneeze() }],
  ]);
  CAST.theo.p.userData.A.face = null;
  // pups everywhere, leaving inky paw prints
  const prints = new THREE.InstancedMesh(new THREE.CircleGeometry(0.035, 8), new THREE.MeshBasicMaterial({ color: 0x0c0a18, transparent: true, opacity: 0.85 }), 400); prints.count = 0; prints.frustumCulled = false; prints.rotation.x = -Math.PI / 2; prints.position.y = 0.012; thing(prints);
  const M = new THREE.Matrix4(); let printAcc = 0;
  const goals = pups.map(() => null); let roam = true;
  const pupMove = dt => pups.forEach((p, i) => {
    let g = goals[i]; if (!g && roam) { const a = Math.random() * Math.PI * 2, r = Math.random() * 3.4; g = goals[i] = V3(P.x + Math.cos(a) * r, 0.05, P.z + Math.sin(a) * r); }
    if (!g) { p.userData.S.mode = 'idle'; return; }
    const d = V3(g.x - p.position.x, 0, g.z - p.position.z), L = d.length();
    if (L < 0.06) { goals[i] = roam ? null : g; p.userData.S.mode = 'idle'; if (!roam) p.rotation.y += (Math.atan2(wren.position.x - p.position.x, wren.position.z - p.position.z) - p.rotation.y) * 0.1; return; }
    d.normalize(); const sp = (p.userData.home ? 2.6 : 2.0) * dt; p.position.addScaledVector(d, Math.min(L, sp)); p.position.y = Math.max(0.05, p.position.y - dt * 2); p.rotation.y = Math.atan2(d.x, d.z); p.userData.S.mode = 'walk';
    printAcc += sp; if (printAcc > 0.22 && prints.count < 400) { printAcc = 0; M.makeTranslation(p.position.x + (Math.random() - 0.5) * 0.08, -p.position.z + (Math.random() - 0.5) * 0.08, 0); prints.setMatrixAt(prints.count++, M); prints.instanceMatrix.needsUpdate = true; }
  });
  S.extra.add(pupMove);
  FX.poof(); await tween(0.3, k => { room.crate.lid.rotation.x = -0.5 - k * 1.6; }); for (let k = 0; k < 6; k++) setTimeout(() => FX.yip(k), k * 140);
  shot('paddock', false, 1.2); await wait(2.6);
  await talk([
    ['brack', '...noise. Oh, bother.', { shot: 'brack' }],
    ['mibs', 'They’re EVERYWHERE! This is the best day of my LIFE!', { shot: [[10.3, 1.25, 2.6], [10.0, 1.05, 1.4]], face: ['mibs', { happy: 1 }] }],
    ['brack', 'Inkpups come running to the sound of a good word. Call them back, Wren. Spell till every pup is home!', { shot: 'brack' }],
  ]);
  CAST.mibs.p.userData.A.face = null;
  // each word calls one pup to sit in a row in front of Wren
  const homeAt = i => { const f = V3(Math.sin(wren.rotation.y), 0, Math.cos(wren.rotation.y)), r = V3(f.z, 0, -f.x); return wren.position.clone().addScaledVector(f, 0.85).addScaledVector(r, (i - 2.5) * 0.32).setY(0.05); };
  await practice(6, 'Call the inkpups back', { onCorrect: n => { const i = n - 1; pups[i].userData.home = true; goals[i] = homeAt(i === 5 ? 2.5 : i); FX.yip(i); } }, 'pups');
  roam = false; await wait(1.2);
  // the smallest one keeps going, right up to Wren's shoe
  goals[5] = wren.position.clone().add(V3(Math.sin(wren.rotation.y) * 0.25, 0.05, Math.cos(wren.rotation.y) * 0.25)); await wait(1.2);
  await talk([
    ['brack', 'Six pups, all home. Lovely work. And would you look at that.', { shot: 'brack' }],
    [null, 'The smallest inkpup had not sat down with the others. She was sitting on Wren’s shoe, wagging a tail made of ink.', { shot: [[11.7, 0.75, 3.0], [11.65, 0.2, 1.85]] }],
    ['brack', 'She’s chosen you. An inkpup only does that once in a blue moon. What will you call her?', { shot: 'brack' }],
    ['wren', 'Comma. Because whenever she’s around, I’ll want to stop and look at her.', { shot: [[11.75, 1.2, 2.9], [11.6, 1.0, 1.6]], face: ['wren', { happy: 1 }] }],
    ['ada', 'Excellent punctuation.', { shot: [[11.2, 1.25, 2.2], [11.2, 1.05, 0.5]] }],
    ['comma', 'Yip!', { do: () => FX.yip(5) }],
  ]);
  S.extra.delete(pupMove); wren.userData.A.face = null; save(4);
}

// ================================================================ 5. The Grand Staircase (on foot)
async function sceneStaircase() {
  music.cue('hall');
  const room = R.stairhall; let theo, mibs, ada, thim, cord, comma, specs;
  const done = { thimble: false, pemberly: false, armor: false };
  await card('Tuesday Evening', 'The Grand Staircase', async () => {
    enter('stairhall'); clearPeople(); S.quill.visible = true;
    room.plaque.set('A PORTRET OF LADY PEMBERLY'); room.armors.forEach(a => { a.userData.visor = 0; a.userData.rattle = 0; }); room.fly.userData.swing = 0; room.door.seam.opacity = 0; room.door.light.intensity = 0;
    standWren(room.spots.wren);
    theo = await kid('theo', [-0.9, 0, 7.6, Math.PI - 0.3]); mibs = await kid('mibs', [-1.5, 0, 8.4, Math.PI / 2]); ada = await kid('ada', [0.9, 0, 7.7, Math.PI + 0.3]);
    toadOn(theo);
    thim = await grown('thimble', room.spots.thimble);
    cord = await kid('cordelia', [5.6, 0, 6.3, -Math.PI / 2 - 0.5]);
    CAST.pemberly = { p: room.pemPerson };
    comma = makeInkpup('#1c1430'); comma.scale.setScalar(0.85); { const st = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(0, 0.36, 0.2); st.rotation.x = -0.6; comma.add(st); }
    comma.position.set(0.5, 0.05, 8.2); thing(comma); CAST.comma = { p: comma };
    // Professor Thimble's spectacles, sitting on top of his head
    specs = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: 0xd8b050, metalness: 0.9, roughness: 0.25, emissive: 0x3a2a00 });
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 6, 16), gm); r.position.x = s * 0.033; specs.add(r); }
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.004, 0.004), gm); specs.add(br);
    const thRY = thim.rotation.y; thim.rotation.y = 0; thim.updateMatrixWorld(true);
    thim.userData.attach('head', specs, V3(0, 0.07, 0.1)); specs.userData.eyes = { p: specs.position.clone(), q: specs.quaternion.clone() };
    thim.userData.attach('head', specs, V3(0, 0.2, 0.02)); specs.userData.top = { p: specs.position.clone(), q: specs.quaternion.clone() }; thim.rotation.y = thRY;
    shot('open', true);
  });
  await talk([
    [null, 'After dinner, the Grand Staircase was full of torchlight, drifting staircases, and portraits whispering behind their frames.'],
    ['ada', 'The staircases move on the hour, every hour. Somebody has to map this place.', { shot: [[0.3, 1.35, 6.4], [0.9, 1.05, 7.7]] }],
    ['theo', 'Somebody has to find out where they keep the pudding.', { shot: [[-0.6, 1.35, 6.3], [-0.9, 1.05, 7.6]] }],
    ['mibs', 'Somebody has to find the DANGEROUS bits.', { shot: [[-0.6, 1.35, 7.6], [-1.5, 1.05, 8.4]], face: ['mibs', { happy: 1 }] }],
    ['ada', 'It’s ten minutes to eight. Go and explore. Talk to people. Meet me at the bottom of the stairs when you’re ready.', { shot: [[0.3, 1.35, 6.4], [0.9, 1.05, 7.7]] }],
  ]);
  mibs.userData.A.face = null;
  walkTo(ada, ...room.spots.ada.slice(0, 1), room.spots.ada[2], 1.1).then(() => turnTo(ada, room.spots.ada[3]));
  walkTo(theo, -2.6, 6.0, 0.9).then(() => turnTo(theo, 1.2)); walkTo(mibs, -1.7, 6.8, 0.9).then(() => turnTo(mibs, -2.0));

  // ---- the hotspots: walk up to someone (or something) and tap to talk
  const pemAt = V3(-6.9, 0, 2.6), armAt = V3(6.7, 0, 4.4);
  const marker = (txt, col) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = col; x.beginPath(); x.arc(64, 64, 46, 0, 7); x.fill(); x.strokeStyle = '#2a1a0a'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#2a1a0a'; x.font = '700 64px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(0.34, 0.34, 1); s.renderOrder = 9; return s; };
  const spots = [
    { id: 'thimble', at: () => thim.position, r: 0.9, h: 2.2, quest: true, run: questThimble },
    { id: 'pemberly', at: () => pemAt, r: 0.6, h: 2.0, quest: true, run: questPemberly },
    { id: 'armor', at: () => armAt, r: 0.8, h: 2.15, quest: true, run: questArmor },
    { id: 'friends', at: () => V3(-2.15, 0, 6.4), r: 1.0, h: 1.75, quest: false, run: chatFriends },
    { id: 'ada', at: () => ada.position, r: 0.7, h: 1.75, quest: false, run: chatAda },
  ];
  spots.forEach(s => { s.mark = marker(s.quest ? '!' : '…', s.quest ? '#f2c94c' : '#e8e0f8'); E.scene.add(s.mark);
    s.proxy = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 2.4, 12), new THREE.MeshBasicMaterial({ visible: false })); E.scene.add(s.proxy); });
  const updMarks = (dt, t) => spots.forEach((s, i) => { const p = s.at(); s.mark.position.set(p.x, (s.id === 'pemberly' ? 3.9 : s.h) + Math.sin(t * 2.5 + i) * 0.05, p.z); s.mark.visible = roaming && !(s.quest && done[s.id]); s.proxy.position.set(p.x, 1.2, p.z); });
  S.extra.add(updMarks);
  const drawQuests = () => { const n = Object.values(done).filter(Boolean).length;
    questBox.innerHTML = `Side quests <b>${n} / 3</b><div class="q ${done.thimble ? 'done' : ''}">Professor Thimble has lost something</div><div class="q ${done.pemberly ? 'done' : ''}">A portrait wants a word</div><div class="q ${done.armor ? 'done' : ''}">The giggling suit of armor</div>`; };
  drawQuests();

  // ---- walking: tap the floor to go there; tap someone to walk over and talk
  let roaming = false, goal = null, busy = false; const canvas = E.renderer.domElement, ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floor = new THREE.Plane(V3(0, 1, 0), 0); let down = null;
  const OBST = () => [[thim.position, 0.5], [ada.position, 0.4], [theo.position, 0.4], [mibs.position, 0.4], [cord.position, 0.4], [room.armors[0].position, 0.55], [room.armors[1].position, 0.55]];
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', e => {
    if (!roaming || busy || !down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) return;
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, E.camera);
    const hit = ray.intersectObjects(spots.map(s => s.proxy))[0];
    if (hit) { const s = spots.find(o => o.proxy === hit.object), p = s.at(), d = V3(wren.position.x - p.x, 0, wren.position.z - p.z); if (d.length() < 0.01) d.set(0, 0, 1); d.normalize();
      goal = { x: p.x + d.x * (s.r + 0.45), z: p.z + d.z * (s.r + 0.45), spot: s }; if (s.id === 'pemberly') goal = { x: -6.4, z: 2.6, spot: s }; if (s.id === 'armor') goal = { x: 6.0, z: 4.4, spot: s }; return; }
    const pt = new THREE.Vector3(); if (ray.ray.intersectPlane(floor, pt)) goal = { x: pt.x, z: pt.z };
  });
  const B = room.walk;
  const walker = dt => {
    if (comma) { const back = V3(wren.position.x - Math.sin(wren.rotation.y) * 0.55 + 0.25, 0.05, wren.position.z - Math.cos(wren.rotation.y) * 0.55); const d = back.clone().sub(comma.position); d.y = 0; const L = d.length();
      if (L > 0.12) { d.normalize(); comma.position.addScaledVector(d, Math.min(L, (L > 1.2 ? 2.6 : 1.4) * dt)); comma.rotation.y = Math.atan2(d.x, d.z); comma.userData.S.mode = 'walk'; } else comma.userData.S.mode = 'idle'; }
    if (!roaming || !goal) return;
    const gx = THREE.MathUtils.clamp(goal.x, B.minX, B.maxX), gz = THREE.MathUtils.clamp(goal.z, B.minZ, B.maxZ);
    const d = V3(gx - wren.position.x, 0, gz - wren.position.z), L = d.length();
    if (L < 0.08) { wren.userData.A.speed = 0; const s = goal.spot; goal = null; if (s) interact(s); return; }
    d.normalize(); const sp = L > 1.5 ? 2.0 : 1.1; wren.position.addScaledVector(d, Math.min(L, sp * dt));
    for (const [c, r] of OBST()) { const o = V3(wren.position.x - c.x, 0, wren.position.z - c.z), ol = o.length(); if (ol < r + 0.3 && ol > 0.001) wren.position.addScaledVector(o.normalize(), r + 0.3 - ol); }
    wren.position.x = THREE.MathUtils.clamp(wren.position.x, B.minX, B.maxX); wren.position.z = THREE.MathUtils.clamp(wren.position.z, B.minZ, B.maxZ);
    let dy = Math.atan2(d.x, d.z) - wren.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); wren.rotation.y += dy * Math.min(1, dt * 9); wren.userData.A.speed = sp > 1.5 ? 3 : 0.8;
  };
  S.extra.add(walker);
  let finish = null; const hubDone = new Promise(r => { finish = r; });
  function roam(on) { roaming = on; document.body.classList.toggle('roam', on); $('hud').classList.toggle('hide', !on);
    if (on) { $('hud').querySelector('.place').textContent = 'The Grand Staircase'; $('hud').querySelector('.hint').textContent = 'Tap the floor to walk · Tap someone with a ! to help them · Drag to look'; cam.bounds = { minX: -7.4, maxX: 7.4, minZ: -10.4, maxZ: 10.4 }; followWren([0, 2.0, 3.4], 1.6); drawQuests(); } else cam.bounds = null; }
  async function interact(s) { if (busy) return; busy = true; roam(false); wren.userData.A.speed = 0; const p = s.at(); await turnTo(wren, Math.atan2(p.x - wren.position.x, p.z - wren.position.z), 0.4); await s.run(); busy = false; if (!finishing) roam(true); }
  let finishing = false; window.__C3 && (window.__C3.hub = { go: id => interact(spots.find(o => o.id === id)), ids: () => spots.map(o => o.id) });

  async function questThimble() {
    if (done.thimble) { await talk([['thimble', 'Lost Words on Thursday, Miss Ashby! I’ll be the one in the corner. People always seem to walk straight through me.', { shot: [[-3.1, 1.65, -0.2], [-4.3, 1.6, -1.0]] }]]); return; }
    const sh = [[-3.1, 1.65, -0.2], [-4.3, 1.6, -1.0]];
    await talk([
      ['thimble', 'Oh! A first-year! How lovely. You haven’t seen my spectacles anywhere, have you? I have looked high and low. I can’t read a single word without them.', { shot: sh }],
      [null, 'Wren could see straight through Professor Thimble’s hands. She could also see his spectacles, sitting right on top of his head.'],
      ['wren', 'I think I can help, Professor. Hold very still.'],
    ]);
    await castSpell(4, 'Find the spectacles', { shot: sh, onCast: (n, T, ok) => { if (!ok) return; setTimeout(() => { FX.chime(1046); const a = specs.userData.top, b = specs.userData.eyes; tween(1.6, k => { specs.position.lerpVectors(a.p, b.p, k); specs.quaternion.slerpQuaternions(a.q, b.q, k); }); }, 600); } });
    await wait(2.2);
    await talk([
      ['thimble', 'Marvellous! There they are! They were on my <i>head</i>. Who on earth put them there?', { shot: sh }],
      ['wren', 'Professor, can I ask you something? Do you know that you’re...', { face: ['wren', { surprised: 0.4 }] }],
      ['thimble', 'Wonderfully punctual? Yes, I am told so all the time. Come to Lost Words on Thursday, Miss Ashby. Goodbye, goodbye!'],
    ]);
    wren.userData.A.face = null; done.thimble = true; drawQuests();
  }
  async function questPemberly() {
    if (done.pemberly) { await talk([['pemberly', 'Ask the paintings, child. We see everything. We simply never get asked.', { shot: 'pem' }]]); return; }
    await talk([
      ['pemberly', 'You there! Child! Yes, you, with the pencil in your hair.', { shot: 'pem' }],
      ['pemberly', 'Read my plaque. Out loud. Go on.'],
      ['wren', 'A portret of... oh.', { shot: 'plaque' }],
      ['pemberly', 'PORTRET! Two hundred years I have hung on this wall, and some fool of a sign-painter spelled it PORTRET. Fix it, child. Spell it properly, and the brass will listen.', { shot: 'pem' }],
    ]);
    await ask('portrait', 'Spell the word on the plaque properly', tries => tries < 2 ? 'Not quite. Say it slowly: <b>por</b>-<b>trait</b>. The end is spelled just like the word <b>trait</b>.' : 'It starts <b>p-o-r-t</b>, and ends <b>r-a-i-t</b>.', 'plaque');
    room.plaque.set('A PORTRAIT OF LADY PEMBERLY'); FX.chime(880); puff(V3(-7.85, 1.95, 2.6), '#ffe8a8', 8, 0.25);
    await talk([
      ['pemberly', 'At LAST! Oh, you marvellous girl.', { shot: 'pem' }],
      ['pemberly', 'If you ever need anything at all, ask the paintings. We see everything that happens in this castle. We simply never get asked.'],
    ]);
    done.pemberly = true; drawQuests();
  }
  async function questArmor() {
    const a = room.armors[1], sh = [[5.0, 1.55, 3.6], [7.4, 1.6, 4.4]];
    if (done.armor) { await talk([['cordelia', 'Go on, then. Shoo. Some of us are reading.', { shot: [[5.2, 1.32, 4.7], [5.6, 1.08, 6.3]] }]]); return; }
    a.userData.rattle = 1; FX.giggle(); setTimeout(FX.rattle, 300);
    await talk([
      [null, 'The suit of armor giggled. Then it giggled again, in a slightly different voice.', { shot: sh }],
      ['wren', 'Hello? Is somebody in there?'],
      ['cordelia', 'Snickerwing moths. They nest in old helmets. Everyone knows that.', { shot: [[5.2, 1.32, 4.7], [5.6, 1.08, 6.3]] }],
      ['cordelia', 'They only leave if something funnier comes along. Or you could cast a Glow at them. If you can.'],
    ]);
    await castSpell(5, 'Shoo the snickerwings', { shot: sh, onCast: (n, T, ok) => { if (!ok) { FX.giggle(); return; } setTimeout(() => {
      tween(0.6, k => { a.userData.visor = k; }); FX.giggle(); setTimeout(FX.giggle, 500);
      for (let k = 0; k < 8; k++) { const m = makeSnickerwing(); m.scale.setScalar(0.9); const st = V3(6.95, 1.62, 4.4); m.position.copy(st); thing(m); m.userData.S.giggle = 3;
        const to = V3(2 - Math.random() * 6, 6 + Math.random() * 5, -2 - Math.random() * 6), ph = Math.random() * 6;
        wait(k * 0.15).then(() => tween(3.5, (kk, raw) => { m.position.lerpVectors(st, to, raw); m.position.x += Math.sin(raw * 9 + ph) * 0.5; m.position.y += Math.sin(raw * 7 + ph) * 0.3; m.rotation.y = raw * 6 + ph; }).then(() => { m.visible = false; })); }
    }, 600); }, weak: m => `A ${m}-word Spark! The moths just giggle harder. They need a <b>Glow</b>: 5 in a row!` });
    await wait(3.0); a.userData.rattle = 0;
    await talk([
      [null, 'Eight snickerwing moths tumbled out of the helmet, laughing their heads off, and fluttered away up into the dark.', { shot: [[3.4, 2.0, 6.4], [5.0, 5.0, 1.0]] }],
      ['cordelia', '...Fine. That was neat.', { shot: [[5.2, 1.32, 4.7], [5.6, 1.08, 6.3]] }],
      ['cordelia', 'Ashby. There’s a door on the third floor. Don’t go looking for it.'],
      ['wren', 'What door?', { shot: [[5.4, 1.25, 5.7], [wren.position.x, 1.0, wren.position.z]] }],
      ['cordelia', 'Exactly.', { shot: [[5.2, 1.32, 4.7], [5.6, 1.08, 6.3]] }],
    ]);
    done.armor = true; drawQuests();
  }
  let chats = 0;
  async function chatFriends() {
    const sh = [[-1.0, 1.35, 5.3], [-2.15, 1.0, 6.4]];
    const sets = [
      [['theo', 'I have found three kitchens, two broom cupboards, and zero puddings. How is that even possible?', { shot: sh }], ['mibs', 'I found a staircase that goes nowhere at all. I LOVE it.', { face: ['mibs', { happy: 1 }] }]],
      [['mibs', 'Lady Pemberly told me the gargoyles on the roof have names. I’m going to learn ALL of them.', { shot: sh }], ['theo', 'Please don’t learn their names. Then they’ll know ours.']],
      [['theo', 'Sir Reginald thinks the knight should get a tiny horse.', { shot: sh }], ['reginald', 'Croak.', { do: () => FX.croak() }]],
    ];
    await talk(sets[chats++ % sets.length]); mibs.userData.A.face = null;
  }
  async function chatAda() {
    const sh = [[1.0, 1.4, -2.2], [1.7, 1.05, -3.7]], n = Object.values(done).filter(Boolean).length;
    if (n < 3) {
      await talk([['ada', n ? `${n} good deed${n > 1 ? 's' : ''} so far. I’m keeping a list. It’s almost eight o’clock. There are still people who could use some help.` : 'You’re back already? It’s almost eight. There are people all over this hall who could use some help.', { shot: sh }]]);
      const c = await choose(['Keep exploring', 'Go up the stairs with Ada']); if (c === 0) return;
    } else await talk([['ada', 'Three good deeds in ten minutes. I’m writing that down. And it’s exactly eight o’clock.', { shot: sh }]]);
    finishing = true; finish();
  }
  roam(true);
  await hubDone;
  S.extra.delete(updMarks); spots.forEach(s => { E.scene.remove(s.mark); E.scene.remove(s.proxy); }); roam(false);
  // ---- eight o'clock: the stairs swing round
  shot('fly', false, 1.0); FX.bong(8); await wait(2.0); FX.grind(); music.cue(null, { fade: 3 });
  await tween(3.6, k => { room.fly.userData.swing = k; });
  await talk([['ada', 'The stairs! They’re joining up with the third floor. Come on!', { shot: 'stairs' }]]);
  // ---- the third floor
  const GY = room.GY, BZ = room.BZ;
  await card('Eight O’Clock', 'The Third Floor', async () => {
    S.extra.delete(walker); clearPeople(); E.scene.remove(comma);
    standWren([0, GY, BZ - 2.2, Math.PI]);
    theo = await kid('theo', [-0.6, GY, BZ - 1.4, Math.PI]); toadOn(theo); mibs = await kid('mibs', [0.65, GY, BZ - 1.5, Math.PI]); ada = await kid('ada', [0.1, GY, BZ - 0.9, Math.PI]);
    comma = makeInkpup('#1c1430'); comma.scale.setScalar(0.85); comma.position.set(0.35, GY + 0.05, BZ - 2.6); comma.rotation.y = Math.PI; thing(comma); CAST.comma = { p: comma };
    shot('corridor', true);
  });
  FX.hum(); music.cue('mystery', { fade: 5 });
  await talk([
    [null, 'The corridor on the third floor was colder than the rest of the castle. And at the very end of it, there was a door.'],
    [null, 'It had no handle. It had no keyhole. There was not even a crack underneath for light to get through.', { shot: 'door' }],
    ['theo', 'Why is it so quiet up here? I can’t even hear the torches anymore.', { shot: [[-0.2, GY + 1.25, BZ - 3.6], [-0.6, GY + 1.05, BZ - 1.4]] }],
    ['wren', 'It’s listening.', { shot: [[0.25, GY + 1.2, BZ - 3.4], [0, GY + 1.0, BZ - 2.2]], face: ['wren', { surprised: 0.5 }] }],
  ]);
  shot('corridor', false, 0.8);
  const glow = tween(5.0, k => { room.door.seam.opacity = k * 0.9; room.door.light.intensity = k * 1.4; });
  await walkTo(wren, 0, BZ - 6.0, 0.6); await glow; FX.hum();
  await talk([[null, 'With every step Wren took, a thin line of silver light grew brighter around the edges of the door.', { shot: 'door' }]]);
  const ng = await grown('nightingale', [0.5, GY, BZ - 1.0, Math.PI]);
  await talk([
    ['nightingale', 'The third floor is out of bounds to first-years.', { shot: [[-0.5, GY + 1.55, BZ - 3.2], [0.5, GY + 1.5, BZ - 1.0]] }],
    [null, 'Everyone jumped. Even Comma.', { shot: [[0.2, GY + 1.3, BZ - 8.4], [0, GY + 1.0, BZ - 4]] }],
    ['nightingale', 'Back down the stairs. All of you. <i>Now</i>.', { shot: [[-0.5, GY + 1.55, BZ - 3.2], [0.5, GY + 1.5, BZ - 1.0]] }],
    ['theo', 'How does she always just APPEAR like that?', { shot: [[-0.2, GY + 1.25, BZ - 3.6], [-0.6, GY + 1.05, BZ - 1.4]] }],
    ['ada', 'Statistically, she can’t <i>always</i> be right behind us.', { shot: [[0.5, GY + 1.25, BZ - 2.6], [0.1, GY + 1.05, BZ - 0.9]] }],
    ['nightingale', 'I always am, Miss Finch.', { shot: [[-0.5, GY + 1.55, BZ - 3.2], [0.5, GY + 1.5, BZ - 1.0]] }],
  ]);
  tween(2.5, k => { room.door.seam.opacity = 0.9 * (1 - k); room.door.light.intensity = 1.4 * (1 - k); });
  walkTo(theo, -0.4, BZ + 1.5, 1.0); walkTo(mibs, 0.4, BZ + 1.5, 1.0); walkTo(ada, 0.1, BZ + 1.8, 1.0);
  shot([[0.8, GY + 1.6, BZ - 1.8], [0, GY + 1.1, BZ - 6]], false, 1.0); await walkTo(wren, 0, BZ - 2.4, 0.9); await turnTo(wren, 0, 0.6);
  await talk([
    [null, 'At the top of the stairs, Wren looked back. The door was still there, pale and silent at the end of the corridor.', { shot: 'door' }],
    [null, 'And she could have sworn it was listening for her.', { do: () => { tween(1.5, (k, r) => { room.door.seam.opacity = Math.sin(r * Math.PI) * 0.6; }); FX.hum(); } }],
  ]);
  await wait(1.6); save(5);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  document.body.classList.remove('roam'); $('hud').classList.add('hide');
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 3</div><h2>Next: The Night of Lanterns</h2>
    <p>At the autumn festival, a runaway book golem stomps through the library, and the friends fight their first real spell battle. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch4">Begin Chapter 4</a><button class="btn ghost" id="again">Play Chapter 3 again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('spellcraft'); S.quill.visible = true; standWren([1.48, 0, 1.0, Math.PI]); shot([[3.2, 2.2, 3.6], [-0.4, 1.4, -3]], true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(4, +jump)); // ?scene=0..4 for testing
music.cue('theme');
const RUN = [sceneSpellcraft, sceneGreenwords, sceneQuillcraft, sceneBeastlore, sceneStaircase];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 5 ? 'Continue Chapter 3' : 'Begin Chapter 3';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = from; i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 5 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C3 = { E, R, S, RUN, play, choose };
