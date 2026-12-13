// The Ending, part two: The Lantern Line Home.
// The last train of the year (letter-birds, promises to write, Cordelia in the doorway), Mom and Dad waiting
// on Platform Midnight, and the next morning, back in her own bedroom, a crossed-out letter drifts onto
// Wren's windowsill. The end of Book One.
// Bee words in the dialogue are wrapped in <b class="bee"> so they show in their own colour.
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { seatOn } from './seat.js?v=24';
import { holdBook, makeBackpack } from './trainprops.js?v=11';
import { makeStory, V3, wait } from './story.js?v=33';
import { platformRoom, compartmentRoom } from './rooms1.js?v=28';
import { bedroomRoom } from './rooms.js?v=25';
import { makeToad, makeInkpup, makeSloth, makeSnackCart } from './creatures.js?v=2';
import { makeCat } from './props.js?v=1';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-home';
const B = w => `<b class="bee">${w}</b>`;
document.body.classList.add('chapter');

$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">The Ending: <i>The Lantern Line Home</i></p>
  <p>The last train of the year, a sloth with a snack cart, and two people waiting on the platform.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ending">Back to the Inks Cup</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

const E = makeEngine($('c'));
$('loading').textContent = 'Stoking the boiler...';
const R = { compartment: compartmentRoom(), platform: platformRoom(), bedroom: bedroomRoom() };
R.bedroom.shots.window = [[0.25, 1.3, -0.7], [0.7, 1.05, -2.35]];
R.bedroom.shots.sill = [[0.55, 1.18, -1.6], [0.7, 1.05, -2.3]];
R.bedroom.shots.wrenWin = [[0.85, 1.15, -2.25], [0.1, 0.97, -1.5]];
const NAMES = {
  wren: ['Wren', '#e8c46a'], mom: ['Mom', '#9fe0c8'], dad: ['Dad', '#ffb07a'], bell: ['Mr. Bellweather', '#9fc0ff'],
  theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], cordelia: ['Cordelia', '#ff8a9a'], reginald: ['Sir Reginald', '#c8d870'],
  sloth: ['The snack-cart sloth', '#d8b890'], comma: ['Comma', '#b8a8ff'], pudding: ['Pudding', '#f0c890'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, place, shot, person, addThing, clearPeople, walkTo, turnTo, tween, practice } = S;
E.bloom.threshold = 0.9;
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; E.scene.fog = null; });

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = hz; const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  whistle() { tone(740, 0, 1.4, 'square', 0.025); tone(932, 0, 1.4, 'square', 0.02); tone(1110, 0.02, 1.3, 'sine', 0.05); hiss(0, 1.4, 0.05); },
  chuff(n = 8, gap = 0.4) { for (let k = 0; k < n; k++) hiss(k * gap, 0.25, 0.09, 900); },
  flutter() { for (let k = 0; k < 6; k++) hiss(k * 0.06, 0.05, 0.08, 3200); tone(1320, 0, 0.25, 'triangle', 0.03, 1760); },
  croak() { tone(140, 0, 0.18, 'sawtooth', 0.06, 90); tone(120, 0.22, 0.22, 'sawtooth', 0.06, 80); },
  yip() { tone(900, 0, 0.12, 'triangle', 0.05, 1400); },
  tap() { for (let k = 0; k < 3; k++) { tone(1800, k * 0.22, 0.05, 'square', 0.02); hiss(k * 0.22, 0.04, 0.08, 4000); } },
  hiss() { hiss(0, 0.6, 0.1, 3000); },
  creak() { tone(180, 0, 0.5, 'sawtooth', 0.025, 260); tone(140, 0.25, 0.4, 'triangle', 0.03, 110); hiss(0, 0.5, 0.03, 600); },
  eerie() { tone(392, 0, 2.2, 'sine', 0.04, 370); tone(587, 0.2, 2.0, 'sine', 0.03, 554); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ---------------------------------------------------------------- helpers
let comma = null;
const follow = dt => { if (!comma || !comma.visible || comma.userData.stay) return;
  const back = V3(wren.position.x - Math.sin(wren.rotation.y) * 0.55 + Math.cos(wren.rotation.y) * 0.3, wren.position.y + 0.05, wren.position.z - Math.cos(wren.rotation.y) * 0.55 - Math.sin(wren.rotation.y) * 0.3);
  const d = back.clone().sub(comma.position); d.y = 0; const L = d.length(); comma.position.y = back.y;
  if (L > 0.12) { d.normalize(); comma.position.addScaledVector(d, Math.min(L, (L > 1.2 ? 2.6 : 1.4) * dt)); comma.rotation.y = Math.atan2(d.x, d.z); comma.userData.S.mode = 'walk'; } else comma.userData.S.mode = 'idle'; };
S.extra.add(follow);
function makeComma(at, stay = false) { comma = makeInkpup('#1c1430'); comma.scale.setScalar(0.85); const st = new THREE.Mesh(new THREE.CircleGeometry(0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); st.position.set(0, 0.36, 0.2); st.rotation.x = -0.6; comma.add(st);
  comma.position.copy(at); addThing(comma, null, 'comma'); comma.userData.stay = stay; return comma; }
// a folded paper bird that flutters round the compartment and out of the window
function letterBird(from, i) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#f4ecd8', side: THREE.DoubleSide, roughness: 0.8, emissive: '#3a3020', emissiveIntensity: 0.3 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 4), m); body.rotation.x = Math.PI / 2; g.add(body);
  const wings = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V3(0, 0, 0.05), V3(s * 0.13, 0, -0.01), V3(0, 0, -0.05)]), m); w.geometry.computeVertexNormals(); g.add(w); return w; });
  g.position.copy(from); addThing(g); g.scale.setScalar(0.85);
  const t0 = performance.now() / 1000, ph = i * 1.7;
  g.tick = (dt, t) => { const u = t - t0; wings.forEach((w, k) => w.rotation.z = (k ? -1 : 1) * Math.sin(t * 18) * 0.7);
    if (u < 3.0) { const a = u * 2.2 + ph; g.position.set(Math.cos(a) * 0.4, 1.15 + Math.sin(u * 3 + ph) * 0.1, -0.35 + Math.sin(a) * 0.25); g.rotation.y = -a; }
    else { g.position.z -= dt * 1.4; g.position.y += dt * 0.25; g.rotation.y = Math.PI; if (g.position.z < -2.6) g.visible = false; } };
  S.tickers.add(g.tick);
  return g;
}

// ================================================================ 1. The last train of the year
async function sceneTrain() {
  music.cue('journey');
  let theo, mibs, ada, cord, toad, sloth, cart; const room = R.compartment, C = room.C;
  const sit = (p, sp) => seatOn(p, Math.sign(sp[0]) * 0.93, sp[2], 0.48, sp[3]);   // hips on the bench, knees over its edge
  let read;
  await card('The Lantern Line', 'The last train of the year', async () => {
    enter('compartment'); clearPeople(); S.quill.visible = true; C.tunnel = 0; C.lamps = 1; C.speed = 0.05;
    sit(wren, room.spots.wren);
    theo = sit(await person('theo', room.spots.theo.slice(0, 3), room.spots.theo[3], true, null, { ink: 'starlight' }), room.spots.theo); CAST.theo = { p: theo };
    toad = makeToad(); toad.scale.setScalar(0.9); theo.userData.attach('head', toad, V3(0, 0.24, 0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
    ada = sit(await person('ada', room.spots.ada.slice(0, 3), room.spots.ada[3], true, null, { ink: 'starlight' }), room.spots.ada); CAST.ada = { p: ada };
    mibs = sit(await person('mibs', room.spots.mibs.slice(0, 3), room.spots.mibs[3], true, null, { ink: 'starlight' }), room.spots.mibs); CAST.mibs = { p: mibs };
    read = holdBook(ada, '#2a3a6a'); read.lookUp(); S.extra.add(read.tick);   // her letter plan for the summer
    const bag = addThing(makeBackpack()); bag.position.set(1.02, 0.48, -0.05); bag.rotation.y = -Math.PI / 2;
    makeComma(V3(0.05, 0.05, -0.85), true); comma.rotation.y = 0.3;
    sloth = addThing(makeSloth(), null, 'sloth'); sloth.position.set(room.spots.sloth[0] - 0.9, 0, room.spots.sloth[2]); sloth.rotation.y = Math.PI / 2; sloth.scale.setScalar(0.95);
    cart = addThing(makeSnackCart()); cart.position.set(room.spots.sloth[0], 0, room.spots.sloth[2]); cart.rotation.y = Math.PI / 2; cart.scale.setScalar(0.85);
    shot('open', true);
  });
  const crawl = dt => { sloth.position.x += dt * 0.02; cart.position.x += dt * 0.02; }; S.extra.add(crawl);
  await talk([
    [null, 'The last train of the year rattled down out of the Lanternfell Mountains, puffing little clouds of words, with the same four friends in the same compartment as before.', { shot: 'open' }],
    [null, 'Only this time, there was an inkpup asleep on the floor between them, and nobody was a stranger.'],
    ['ada', 'I have written us a summer ' + B('passage') + ' plan. One letter a week each. Letters are due on Sundays. Late letters will be marked down.', { shot: 'ada' }],
    ['mibs', 'You can’t mark down a LETTER, Ada.', { shot: 'mibs' }],
    ['ada', 'Watch me.', { shot: 'ada' }],
    ['theo', 'I’ll write every week. I’ll write. Right. Write! The paper one. You know what I mean.', { shot: 'theo' }],
    ['wren', 'How do we even send letters from home? There’s no Lantern Line post office on Maple Street.', { shot: 'wren' }],
    ['ada', 'Letter-birds, of course. You spell a word onto the paper and it folds itself up and flies. Every first-year learns it on the last day. Rule forty.', { shot: 'ada' }],
    ['mibs', 'Let’s make some now! One for each of us, so we remember to write. Go on, Wren!', { shot: 'mibs' }],
  ]);
  let n = 0;
  await practice(5, 'Fold the letter-birds', { onCorrect: () => { letterBird(V3(0, 1.3, 0.2), n++); FX.flutter(); } }, 'friends');
  await wait(2.5);
  await talk([
    [null, 'Five little paper birds fluttered round and round the compartment, and then out through the open window, into the evening, carrying the very first ' + B('missive') + ' of the summer.', { shot: 'window' }],
  ]);
  // Cordelia in the doorway
  cord = await person('cordelia', room.spots.doorway.slice(0, 3), room.spots.doorway[3], false, null, { ink: 'ember' }); CAST.cordelia = { p: cord };
  await talk([
    ['cordelia', 'So this is where the Inks Cup winners sit. It’s exactly as cramped as I remembered.', { shot: 'door' }],
    ['mibs', 'Cordelia! Come in! There’s room on the floor next to Comma.', { shot: 'mibs' }],
    ['cordelia', 'I am a Thorne. Thornes do not sit on floors.', { shot: 'door' }],
    ['cordelia', 'I just came to say... my family is having its summer ball. It is a very ' + B('august') + ' occasion. You are all extremely not invited.'],
    ['cordelia', 'But I might write. If I’m bored. Which I will be. Because none of you will be there.'],
    ['wren', 'I’ll write back, Cordelia. Every time.', { shot: 'wren' }],
    ['cordelia', 'Fine. Good. That is acceptable.', { shot: 'door' }],
    [null, 'She turned to go, and then, very quickly, while nobody was supposed to be looking, she smiled.', { do: () => { cord.userData.A.face = { happy: 1 }; } }],
  ]);
  await walkTo(cord, room.spots.doorway[0] + 1.4, room.spots.doorway[2], 1.0); cord.visible = false;
  C.tunnel = 1;
  await talk([
    [null, 'The train roared into the long tunnel under the mountains, the one that came out, impossibly, under a small town library.', { shot: 'friends' }],
    ['theo', 'Wren? Next year... it’ll be us again, won’t it? All of us?', { shot: 'theo' }],
    ['wren', 'All of us. I promise.', { shot: 'wren' }],
  ]);
  C.tunnel = 0; S.extra.delete(crawl); S.extra.delete(read.tick); save(1);
}

// ================================================================ 2. Platform Midnight, the other way round
async function scenePlatform() {
  music.cue('home');
  let mom, dad, bell; const room = R.platform, T = room.train, TS = T.userData.S, DOORX = -6 + T.userData.door.x;
  await card('Platform Midnight', 'Home again', async () => {
    enter('platform'); clearPeople(); S.quill.visible = true;
    T.position.x = -6; TS.speed = 0; TS.steam = 0.7; T.userData.setLamp(1); T.userData.door.open(0);
    place(wren, [DOORX, 0, -2.35, 0]);   // just inside the carriage door
    mom = await person('mom', room.spots.mom.slice(0, 3), room.spots.mom[3]); CAST.mom = { p: mom };
    dad = await person('dad', room.spots.dad.slice(0, 3), room.spots.dad[3]); CAST.dad = { p: dad };
    bell = await person('bellweather', room.spots.booth.slice(0, 3), room.spots.booth[3]); CAST.bell = { p: bell };
    makeComma(V3(DOORX + 0.25, 0.05, -2.6));
    shot('steam', true);
  });
  await talk([
    [null, 'The train sighed to a stop in a great cloud of steam and spelling. And there, on the platform, exactly where she had left them, were two people.', { shot: 'steam' }],
  ]);
  // the carriage door swings open and Wren hops down onto the platform, then runs to them
  shot([[DOORX - 2.4, 1.45, 0.7], [DOORX, 1.15, -1.9]], false, 1.2); await wait(0.6); FX.creak();
  await tween(0.9, k => T.userData.door.open(1 - Math.pow(1 - k, 2)));
  await walkTo(wren, DOORX, -1.25, 1.0);
  const ws = room.spots.wren; shot('group', false, 0.8); await walkTo(wren, ws[0], ws[2], 2.8); await turnTo(wren, 0, 0.3);
  const MOMS = [[-0.7, 1.55, 1.4], [-2.0, 1.38, 1.6]], DADS = [[-1.0, 1.55, 0.8], [-0.1, 1.38, 1.9]];
  const toWren = (p, k = 0.25) => turnTo(p, Math.atan2(ws[0] - p.position.x, ws[2] - p.position.z), k);
  toWren(mom); toWren(dad);
  // the hug: both parents step in, arms out, and Wren hugs back; on Dad's next line they step back to look at her
  const home0 = { mom: mom.position.clone(), dad: dad.position.clone() };
  const hug = async () => { wren.userData.A.gesture = 'hug'; wren.userData.A.face = { happy: 1 };
    for (const [p, x, z] of [[mom, ws[0] - 0.34, ws[2] + 0.3], [dad, ws[0] + 0.3, ws[2] + 0.32]]) { p.userData.A.gesture = 'hug'; p.userData.A.face = { happy: 1 }; walkTo(p, x, z, 1.4).then(() => toWren(p, 0.2)); } };
  const release = () => { for (const p of [wren, mom, dad]) { p.userData.A.gesture = null; }
    for (const [p, h] of [[mom, home0.mom], [dad, home0.dad]]) walkTo(p, h.x, h.z, 1.0).then(() => toWren(p, 0.3)); };
  await talk([
    ['mom', 'WREN!', { shot: 'group' }],
    [null, 'Wren ran the last few steps, and Mom and Dad caught her in the biggest, squashiest hug in the history of hugs.', { do: () => hug() }],
    ['dad', 'Let me look at you. You’re taller. Are you taller? Mom, is she taller?', { shot: DADS, do: () => release() }],
    ['mom', 'It’s been one school year, love. She’s the same height.', { shot: MOMS }],
    ['dad', 'She looks taller. Wiser, too. And who is THIS?', { shot: DADS }],
    [null, 'Comma had poked her small black nose out from behind Wren’s boots.', { shot: [[-0.2, 0.75, 1.75], [-0.6, 0.2, 0.56]], do: () => FX.yip() }],
    ['wren', 'This is Comma. She’s an inkpup. She sort of... came with me. Like a ' + B('stowaway') + '. Can she stay? Please?', { shot: [[-0.85, 1.12, 2.6], [-1.0, 0.97, 1.2]] }],
    ['dad', 'Does she eat bread?', { shot: DADS }],
    ['wren', 'She eats commas, mostly. Out of books.', { shot: [[-0.85, 1.12, 2.6], [-1.0, 0.97, 1.2]] }],
    ['mom', 'Then she can stay. As long as she leaves the full stops alone. Your father needs those.', { shot: MOMS }],
    ['mom', 'So. How was school?'],
    [null, 'Wren thought about the Inking, and the golem, and the staircase, and the forest, and the Door, and the storm of crossed-out letters, and four hands on her shoulders.', { shot: 'wren' }],
    ['wren', 'It was... pretty ordinary, really.', { shot: [[-0.85, 1.12, 2.6], [-1.0, 0.97, 1.2]], face: ['wren', { happy: 0.6 }] }],
    ['dad', 'Liar.', { shot: DADS, face: ['dad', { happy: 1 }] }],
    ['bell', 'All aboard for nowhere-at-all! Last train of the year! Mind the ticklish step, folks!', { shot: 'booth', do: () => { wren.userData.A.face = null; CAST.dad.p.userData.A.face = null; } }],
  ]);
  // the carriage door shuts, and the train pulls away
  FX.creak(); await tween(0.6, k => T.userData.door.open(1 - k));
  turnTo(wren, Math.PI, 0.4); FX.whistle(); TS.steam = 1; shot('train', false, 0.9); FX.chuff(12, 0.4);
  await tween(6, (k, raw) => { const e = raw * raw; T.position.x = -6 - e * 80; TS.speed = 14 * raw; });
  await talk([
    [null, 'The Lantern Line puffed away into the dark, and the last thing Wren saw was four small hands waving from a window, and a toad, waving too.', { shot: 'arrive' }],
    ['dad', 'Come on, my clever girl. There’s fresh bread at home. I made you a whole loaf shaped like a quill.', { shot: 'group' }],
  ]);
  save(2);
}

// ================================================================ 3. The next morning
function crossedLetter() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.font = '700 96px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1a1018'; x.fillText('M', 64, 70);
  x.strokeStyle = '#b00808'; x.lineWidth = 9; x.beginPath(); x.moveTo(12, 92); x.lineTo(116, 40); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, opacity: 0 }));
  return m;
}
async function sceneMorning() {
  let cat; const room = R.bedroom;
  music.cue('maple', { fade: 3 });
  await card('Maple Street', 'The next morning', async () => {
    enter('bedroom'); clearPeople(); S.quill.visible = true;
    place(wren, [0.1, 0, -1.5, Math.PI - 0.25]);
    cat = makeCat(); const b = room.spots.bed; cat.position.set(b[0] + 0.1, b[1], b[2] + 0.3); cat.rotation.y = 0.5; addThing(cat, null, 'pudding');
    makeComma(V3(-0.9, 0.58, -0.9), true); comma.rotation.y = 1.2;
    shot('open', true);
  });
  await talk([
    [null, 'The next morning, Wren woke up in her own room, on Maple Street, with her enormous dictionary on her desk and the sun on the curtains. Pudding was curled up at the foot of the bed. Comma was asleep on Pudding.', { shot: 'open' }],
    [null, 'For a moment, she wondered whether the whole year had been a dream.'],
    [null, 'Then she saw Grandma’s quill on her desk, and Grandma’s letter beside it, and she knew that it had not.', { shot: 'window' }],
    ['wren', '“The next door is closer to home than you think.” Closer than Quillmoor? Closer than the library?', { shot: 'wrenWin' }],
  ]);
  // tap, tap, tap: a crossed-out letter on the windowsill
  FX.tap();
  const L = crossedLetter(); L.position.set(0.7, 1.7, -2.3); addThing(L);
  shot('sill', false, 1.2);
  await tween(3.2, (k, raw) => { L.material.opacity = Math.min(1, raw * 3); L.position.set(0.7 + Math.sin(raw * 9) * 0.08 * (1 - raw), 1.7 - raw * 0.7, -2.3); L.rotation.z = Math.sin(raw * 7) * 0.5 * (1 - raw) + raw * 0.12; L.rotation.x = -0.2 * raw; });
  FX.eerie(); cat.userData.S.mode = 'idle'; FX.hiss(); music.cue('mystery', { fade: 2 });
  await talk([
    [null, 'Something small and dark drifted down past the glass and landed, very softly, on the windowsill.', { shot: 'sill' }],
    [null, 'It was a single letter M, with a long red line through it.'],
    ['pudding', 'HSSSSSS.', { shot: 'cat' }],
    [null, 'Comma woke up, and growled her tiny growl, and every hair on her inky back stood straight up.'],
    ['wren', 'M. For... memory?', { shot: 'wrenWin', face: ['wren', { surprised: 0.5 }] }],
    [null, 'Wren picked up Grandma’s quill. It was warm in her hand, the way it always was when something was about to happen.'],
    ['wren', 'Okay, Unspeller. I know you’re out there. And I know you want the next word.', { shot: 'wrenWin', face: ['wren', { surprised: 0, happy: 0.2 }] }],
    ['wren', 'But you’ll have to get past me. And Theo, and Mibs, and Ada, and Cordelia, and Comma, and Pudding.'],
    ['wren', 'After breakfast.', { face: ['wren', { happy: 0.9 }] }],
  ]);
  wren.userData.A.face = null; save(3);
}

// ---------------------------------------------------------------- the end of the book
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">THE END OF BOOK ONE</div><h2>Wren Ashby and the Silent Door</h2>
    <p>${n >= 400 ? 'You spelled <b>all 400</b> bee words in this book. Every single one!' : `You spelled <b>${n}</b> of the 400 bee words in this book. Read it again to find the rest!`} Wren, Theo, Mibs, Ada, Cordelia and Comma will be back in <b>Book Two: Wren Ashby and the Memory Door</b>.</p>
    <div class="btns"><a class="btn" href="#hall">Visit the Hall of Echoes</a><a class="btn ghost" href="#prologue">Read it again from the Prologue</a><button class="btn ghost" id="again">Play this part again</button></div>`;
  $('end').classList.add('show'); music.cue('farewell');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

{ const room = R.compartment; enter('compartment'); shot('open', true); room.C.speed = 0.05; }
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(2, +jump));
music.cue(at === 2 ? 'maple' : 'journey');
const RUN = [sceneTrain, scenePlatform, sceneMorning];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 3 ? 'Continue the journey home' : 'Ride the Lantern Line home';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 3 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__CH = { E, R, S, RUN, play };
