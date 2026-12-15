// Prologue: The Ten-Word Trouble.
// Home and school, back and forth. Every time Wren spells ten words, something impossible happens,
// until her parents tell her everything and a paper crane arrives from Quillmoor.
import * as THREE from 'three';
import { makeEngine } from './engine.js';
import { meet, CLASSMATES, STUDENTS } from './cast.js?v=28';
import { makeVRMPerson } from './vrm.js?v=32';
import { makeSpellUI } from './spell.js?v=23';
import { WORDS } from './block.js';
import { buildRooms } from './rooms.js?v=24';
import { makeCat, makeHat, makeCandyRain, makeBread, makeCrane, SND } from './props.js?v=1';
import { seatOn, moodOf } from './seat.js?v=24';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const wait = s => new Promise(r => setTimeout(r, s * 1000));
const KEY = 'wren1-progress';
const SCENES = ['bedroom', 'classroom', 'gym', 'kitchen'];
document.body.classList.add('prologue');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Prologue: <i>The Ten-Word Trouble</i></p>
  <p>Wren is eight, she has read the dictionary twice, and she is the youngest speller ever to reach the District Bee. Lately, whenever she spells ten words, something impossible happens.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch1">Chapter 1: The Lantern Line</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
document.getElementById('hud').classList.add('hide');

const E = makeEngine($('c'));
E.banners = [];
const R = buildRooms(); Object.values(R).forEach(r => { r.g.visible = false; E.scene.add(r.g); });
$('loading').textContent = 'Sharpening the pencils...';
const wren = await makeVRMPerson('assets/vrm/wren.vrm?v=2', { smile: 0.3 }); E.scene.add(wren);
if (wren.userData.vrm.lookAt) wren.userData.vrm.lookAt.target = E.camera;
const ui = makeSpellUI(WORDS, null);

// ---------------------------------------------------------------- things that update every frame
const tickers = new Set(), tweens = new Set();
function tween(dur, f) { return new Promise(res => { let t = 0; const fn = dt => { t += dt; const k = Math.min(1, t / dur); f(k * k * (3 - 2 * k), k); if (k >= 1) { tweens.delete(fn); res(); } }; tweens.add(fn); }); }
function walkTo(p, x, z, speed = 1.0) {
  return new Promise(res => { const fn = dt => { const d = V3(x - p.position.x, 0, z - p.position.z), L = d.length();
    if (L < 0.05) { p.userData.A.speed = 0; tweens.delete(fn); res(); return; }
    d.normalize(); p.position.addScaledVector(d, Math.min(L, speed * dt)); const want = Math.atan2(d.x, d.z); let dy = want - p.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.rotation.y += dy * Math.min(1, dt * 8); p.userData.A.speed = 0.8; };
    tweens.add(fn); });
}
function turnTo(p, ry, dur = 0.6) { const a = p.rotation.y; let d = ry - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return tween(dur, k => p.rotation.y = a + d * k); }

// ---------------------------------------------------------------- camera: cut or glide between shots, drag to look around a little
const cam = { follow: null, followOff: V3(0, 0, 0), pos: V3(0, 1.5, 4), look: V3(0, 1, 0), wantPos: V3(0, 1.5, 4), wantLook: V3(0, 1, 0), rate: 1.6, yaw: 0, pitch: 0, off: 0 };
let room = null;
function shot(s, cut = false, rate = 1.6) { cam.follow = null; const [p, l] = typeof s === 'string' ? room.shots[s] : s; cam.wantPos.set(...p); cam.wantLook.set(...l); cam.rate = rate; cam.yaw = cam.pitch = 0; if (cut) { cam.pos.copy(cam.wantPos); cam.look.copy(cam.wantLook); } }
function camUpdate(dt) {
  if (cam.follow) { const f = new THREE.Vector3(); cam.follow.getWorldPosition(f); cam.wantLook.copy(f); cam.wantPos.copy(f).add(cam.followOff); }
  const k = 1 - Math.exp(-dt * cam.rate * 2); cam.pos.lerp(cam.wantPos, k); cam.look.lerp(cam.wantLook, k);
  const off = cam.pos.clone().sub(cam.look).applyAxisAngle(V3(0, 1, 0), cam.yaw); off.y += cam.pitch * off.length() * 0.5;
  E.camera.position.copy(cam.look).add(off); E.camera.lookAt(cam.look);
  const pc = $('panel').classList, up = !pc.contains('closed') && !pc.contains('away') ? 1 : 0; cam.off += (up - cam.off) * Math.min(1, dt * 4);
  if (cam.off > 0.001) E.camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.22 * cam.off, innerWidth, innerHeight); else E.camera.clearViewOffset();
}
const canvas = E.renderer.domElement; let down = null;
canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false }; });
addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 8) down.moved = true; if (down.moved) { cam.yaw = Math.max(-0.7, Math.min(0.7, down.yaw - dx * 0.004)); cam.pitch = Math.max(-0.35, Math.min(0.5, down.pitch + dy * 0.003)); } });
addEventListener('pointerup', e => { if (down && !down.moved && e.target === canvas) advance(); down = null; });

// ---------------------------------------------------------------- the cast
const CAST = {}; // name -> { p, col, label }
const NAME = { wren: ['Wren', '#e8c46a'], mom: ['Mom', '#9fe0c8'], dad: ['Dad', '#ffb07a'], pudding: ['Pudding', '#f2a8b0'], delgado: ['Mr. Delgado', '#9fc0ff'], gus: ['Gus', '#c8e07a'], priya: ['Priya', '#e0a8ff'], pruitt: ['Ms. Pruitt', '#ffd0a0'], kid: ['A kid in the bleachers', '#c8e07a'] };
CAST.wren = { p: wren };
const people = []; // per-scene people (removed when the scene ends)
async function person(o, at, ry = 0, sit = false, parent = null) {
  const p = await meet(o); p.position.set(...at);
  if (p.userData.vrm.lookAt) p.userData.vrm.lookAt.target = E.camera; p.rotation.y = ry; p.userData.A.sit = sit ? 1 : 0;
  p.userData.A.t0 = Math.random() * 5; p.setTime(sit ? 'Sitting_Idle_Loop' : 'Idle_Loop', Math.random() * 3);
  (parent || room.g).add(p); people.push(p); return p;
}
function clearPeople() { people.forEach(p => { p.parent && p.parent.remove(p); p.dispose?.(); }); people.length = 0; Object.keys(CAST).forEach(k => { if (k !== 'wren') delete CAST[k]; }); }
// grown-ups
const ADULT = { mom: 'mom', dad: 'dad', delgado: 'delgado', pruitt: 'pruitt' }; // VRoid people, see js/cast.js
const KIDS = CLASSMATES, GUS = 'gus';  // Maple Street third graders
const BEE_KIDS = [...CLASSMATES, ...STUDENTS]; // the gym: Maple Street kids plus spellers from other schools
const SIT_KID = 0.145, SIT_ADULT = 0.185;

// ---------------------------------------------------------------- dialogue
let talkDone = null, typing = null;
function advance() { if (typing) { typing.finish(); return; } if (talkDone) { const f = talkDone; talkDone = null; f(); } }
$('talk').addEventListener('pointerup', e => { e.stopPropagation(); advance(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && $('panel').classList.contains('closed')) { e.preventDefault(); advance(); } });
function sayLine(who, text) {
  return new Promise(res => {
    const [nm, col] = who ? NAME[who] : ['', ''];
    $('talk').classList.remove('hide'); document.body.classList.add('talking');
    $('who').textContent = nm; $('who').style.color = col; $('talk').classList.toggle('narr', !who);
    const sp = who && CAST[who] && CAST[who].p && CAST[who].p.userData.A ? CAST[who].p : null; if (sp) { sp.userData.A.talk = 1; sp.userData.A.speak = Math.min(4, text.length * 0.045); sp.userData.A.mood = moodOf(text); }
    // typewriter (tags are kept whole)
    const parts = text.match(/<[^>]+>|[^<]/g) || []; let i = 0, acc = 0; const out = $('line');
    const draw = () => { out.innerHTML = parts.slice(0, i).join(''); };
    typing = { finish() { i = parts.length; draw(); typing = null; tweens.delete(fn); } };
    const fn = dt => { acc += dt * 55; while (acc > 1 && i < parts.length) { i++; acc--; } draw(); if (i >= parts.length) { typing = null; tweens.delete(fn); } };
    tweens.add(fn); out.innerHTML = '';
    talkDone = () => { if (sp) { sp.userData.A.talk = 0; sp.userData.A.mood = null; } res(); };
  });
}
async function talk(lines) {
  for (const L of lines) {
    const [who, text, o = {}] = L;
    if (o.shot) shot(o.shot, o.cut);
    if (o.face && CAST[o.face[0]]) CAST[o.face[0]].p.userData.A.face = o.face[1];
    if (o.do) o.do();
    await sayLine(who, text);
  }
  $('talk').classList.add('hide'); document.body.classList.remove('talking');
}
async function card(title, sub, mid) {
  $('card').innerHTML = `<div><div class="ct">${title}</div><div class="cs">${sub}</div></div>`; $('card').classList.add('show'); await wait(1.0);
  if (mid) await mid(); await wait(1.6); $('card').classList.remove('show'); await wait(0.6);
}
function enter(name) { Object.values(R).forEach(r => r.g.visible = false); room = R[name]; room.g.visible = true; }
function place(p, [x, y, z, ry = 0], sit = false, sitOff = SIT_KID) { p.position.set(x, sit ? y - sitOff : y, z); p.rotation.y = ry; p.userData.A.sit = sit ? 1 : 0; }
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };
async function practice(label) {
  document.body.classList.add('spelling'); shot('spell');
  await ui.practice(10, label);
  document.body.classList.remove('spelling');
}

// ================================================================ 1. Saturday morning, Wren's bedroom
async function sceneBedroom() {
  music.cue('maple');
  await card('Saturday Morning', 'Wren’s room, thirty-seven days before the District Spelling Bee', async () => {
    enter('bedroom'); clearPeople(); place(wren, room.spots.wren);
    const cat = makeCat(); const b = room.spots.bed; cat.position.set(b[0] + 0.1, b[1], b[2] + 0.3); cat.rotation.y = 0.5; room.g.add(cat); tickers.add(cat.tick); people.push(cat); CAST.pudding = { p: cat }; room.cat = cat;
    shot('open', true);
  });
  const cat = room.cat;
  await talk([
    [null, 'Wren Ashby was eight years old, and she had read the dictionary twice. The second time was just for fun.'],
    ['wren', 'Okay, Pudding. Thirty-seven days until the District Bee. Everybody else in it is in middle school, so I need to practice. A lot.', { shot: 'spell' }],
    ['pudding', 'Mrrp.', { shot: 'cat', do: () => SND.meow() }],
    ['wren', 'I’ll take that as a yes. Ten words, and then pancakes.', { shot: 'spell' }],
  ]);
  await practice('Morning practice');
  // ---- ten words: Pudding floats off the bed and paddles around the ceiling
  shot('cat', false, 2); SND.magic(); await wait(0.8);
  cat.userData.S.home.copy(cat.position); cat.userData.S.centre.set(-0.2, 0, -0.3); cat.userData.S.ceilY = room.H - 0.45; cat.userData.S.r = 0.75; cat.userData.S.mode = 'float'; SND.meow();
  wren.userData.A.face = { surprised: 1, happy: 0 };
  await wait(1.2); shot('ceiling', false, 0.9); await wait(2.2);
  await talk([
    ['wren', 'Pudding? Pudding! Cats do not float!'],
    [null, 'Pudding did not seem to know that. She paddled around the ceiling light like it was a pond on a summer day.', { do: () => SND.purr() }],
    ['mom', 'Wren! Pancakes!', { shot: 'door' }],
  ]);
  cat.userData.S.home.set(room.spots.bed[0] + 0.1, room.spots.bed[1], room.spots.bed[2] + 0.3); cat.userData.S.mode = 'land';
  // the door swings open, and Mom steps in from the hall
  shot('door', false, 1.0); SND.creak?.(); await tween(1.0, k => room.door.open(1 - Math.pow(1 - k, 2)));
  const mom = await person(ADULT.mom, [room.spots.door[0] - 0.5, 0, room.spots.door[2]], Math.PI / 2); CAST.mom = { p: mom };
  await walkTo(mom, -1.45, 1.15, 0.9); await turnTo(mom, Math.PI / 2 + 0.6);
  wren.userData.A.face = { surprised: 0.4, happy: 0.1 };
  await talk([
    ['mom', 'Everything all right up here? I heard a thump.'],
    ['wren', 'Pudding was on the ceiling. Swimming. I spelled ten words in a row, and she just... floated.', { shot: 'spell' }],
    ['pudding', 'Mrrrr.', { shot: 'cat', do: () => SND.purr() }],
    ['mom', 'Cats love high places, sweetheart.', { shot: 'door' }],
    [null, 'Mom said it a little too quickly. Then she looked up at the ceiling for a long, long moment.', { do: () => { mom.userData.A.tilt = 1.2; mom.userData.A.face = { surprised: 0.4, happy: 0 }; } }],
    ['mom', 'Pancakes. Bring your word list.', { do: () => { mom.userData.A.tilt = 0; mom.userData.A.face = null; } }],
  ]);
  wren.userData.A.face = null; save(1);
}

// ================================================================ 2. Monday, Mr. Delgado's class
async function sceneClassroom() {
  music.cue('maple');
  let gus, hat, delgado, priya; const kids = [];
  await card('Monday', 'Mr. Delgado’s third-grade class, Maple Street Elementary', async () => {
    enter('classroom'); clearPeople(); place(wren, room.spots.wren);
    delgado = await person(ADULT.delgado, room.spots.teacher.slice(0, 3), room.spots.teacher[3]); CAST.delgado = { p: delgado };
    // classmates at their desks (Wren's own desk, front row, stays empty)
    const free = room.desks.filter((d, i) => i !== 2); let ki = 0;
    for (const d of free) {
      if (d === room.spots.gusDesk) { gus = await person(GUS, [d.x, 0.38 - SIT_KID, d.z - 0.03], Math.PI, true); CAST.gus = { p: gus }; seatOn(gus, d.x, d.z, 0.38, Math.PI, { thigh: 0.06 }); continue; }
      if (ki >= KIDS.length) continue; const k = await person(KIDS[ki], [d.x, 0.38 - SIT_KID, d.z - 0.03], Math.PI, true); seatOn(k, d.x, d.z, 0.38, Math.PI + (Math.random() - 0.5) * 0.3, { thigh: 0.06 }); k.userData.desk = d; kids.push(k); k.userData.A.talk = ki % 3 === 0 ? 1 : 0; if (ki === 0) { priya = k; CAST.priya = { p: k }; } ki++;
    }
    hat = makeHat(); hat.scale.setScalar(1.1); gus.userData.attach('head', hat, V3(0, 0.185, 0)); tickers.add(hat.tick);
    shot('open', true);
  });
  await talk([
    ['delgado', 'All right, spellers! Wren is going to the District Bee, so this week she practices in front of all of us. Everybody be a nice, <b class="bee">candid</b>... no, that’s not it. A nice, quiet audience.', { shot: 'teacher' }],
    ['gus', 'Mr. D, can I keep my hat on? It’s my lucky hat.', { shot: 'gus' }],
    ['delgado', 'The board says no hats, Gus.', { shot: 'teacher' }],
    ['gus', 'The board doesn’t know how lucky it is.', { shot: 'gus' }],
    ['delgado', 'Fine. Just this once. Wren, ten words, nice and loud.', { shot: 'teacher' }],
  ]);
  await practice('Class practice');
  // ---- ten words: Gus's hat grows whiskers, ears and a tail, and scurries off
  shot('gus', false, 2); await wait(0.6); SND.magic();
  const S = hat.userData.S; S.mode = 'grow'; await wait(1.6); SND.squeak();
  gus.userData.A.face = null; await wait(0.6);
  // hop off his head, down to the desk, across the floor and out the door
  const start = new THREE.Vector3(); hat.getWorldPosition(start); room.g.attach(hat);
  const d = room.spots.gusDesk, dr = room.spots.door;
  S.path = new THREE.CatmullRomCurve3([start, V3(d.x + 0.15, 0.9, d.z - 0.45), V3(d.x + 0.2, 0.64, d.z - 0.45), V3(d.x + 0.6, 0.35, d.z - 0.1), V3(d.x + 1.2, 0.02, d.z + 0.3), V3(1.5, 0.02, 1.4), V3(3.2, 0.02, 2.4), V3(dr[0] + 0.6, 0.02, dr[2])]);
  wren.userData.A.face = { surprised: 1, happy: 0 };
  await talk([['gus', 'My hat! My HAT has a TAIL!', { shot: 'gus' }]]);
  // the camera chases the mouse across the room and out the door
  S.t = 0; S.dur = 4.6; S.mode = 'run'; hat.quaternion.identity(); hat.scale.setScalar(0.85);
  const sq = setInterval(() => SND.squeak(), 600);
  cam.follow = hat; cam.followOff.set(-1.1, 0.9, 1.6); cam.rate = 1.4; await wait(4.8); clearInterval(sq);
  await talk([['priya', 'It has whiskers!', { shot: 'room' }]]);
  // the whole class jumps up, out into the aisles, and after the hat through the door
  function chase() {
    kids.forEach((k, i) => { const d = k.userData.desk, aisle = d.x + (d.x < 4 ? 1.0 : -1.0);
      setTimeout(async () => { k.userData.A.sit = 0; k.userData.A.talk = 1; k.position.y = 0; await turnTo(k, Math.atan2(aisle - k.position.x, 0), 0.25);
        await walkTo(k, aisle, d.z + 0.35, 2.2); await walkTo(k, dr[0] - 0.5 - (i % 3) * 0.25, dr[2] + ((i % 2) - 0.5) * 0.5, 2.4);
        await walkTo(k, dr[0] + 0.8, dr[2], 2.4); k.visible = false; }, 150 + i * 220); });
    setTimeout(async () => { gus.userData.A.sit = 0; gus.position.y = 0; const g = room.spots.gusDesk; await walkTo(gus, g.x + 1.0, g.z + 0.35, 2.0); await walkTo(gus, dr[0] - 0.3, dr[2], 2.4); }, 900);
  }
  await talk([
    ['delgado', 'Everyone stay calm! Nobody chase the hat!', { shot: 'teacher' }],
    [null, 'Everyone chased the hat.', { shot: 'room', do: () => chase() }],
    ['gus', 'Come back! You’re supposed to be LUCKY!', { shot: 'door' }],
    [null, 'They found the hat at lunch, asleep in the lost and found. It was a hat again. Mostly. It still squeaked a little when Gus put it on.', { shot: 'spell' }],
    ['wren', 'That’s twice. Ten words, and something impossible happens.', { face: ['wren', { surprised: 0, happy: 0, relaxed: 0.3 }] }],
    ['wren', 'One time is an accident. Two times is a pattern.'],
  ]);
  wren.userData.A.face = null; save(2);
}

// ================================================================ 3. Thursday, bee practice in the gym
async function sceneGym() {
  music.cue('maple');
  let pruitt, rain = null;
  await card('Thursday After School', 'Bee practice with Ms. Pruitt, in the Maple Street gym', async () => {
    enter('gym'); clearPeople(); place(wren, room.spots.wren); room.bleach.position.y = 0;
    const [cx, , cz] = room.spots.coach; pruitt = await person(ADULT.pruitt, [cx + 0.56, 0.47 - SIT_ADULT, cz - 0.2], -Math.PI / 2, true); CAST.pruitt = { p: pruitt };
    // kids on the bleachers (children of the bleachers, so they float with them)
    const spots = [[-4.2, 0], [-2.6, 1], [-1.2, 0], [0.4, 2], [1.6, 1], [3.0, 0], [4.4, 2], [-3.6, 2]];
    for (let i = 0; i < spots.length; i++) { const [x, t] = spots[i], s = room.spots.seats[t]; const k = await person(BEE_KIDS[i], [x, s.y - SIT_KID, s.z + 0.03], (Math.random() - 0.5) * 0.4, true, room.bleach); k.userData.A.talk = i % 2; if (i === 2) CAST.kid = { p: k }; }
    shot('open', true);
  });
  await talk([
    ['pruitt', 'Welcome, spellers. Remember: say the word, spell it, then say it again. And Wren? Breathe.', { shot: 'coach' }],
    ['wren', 'I always breathe. It’s one of my best things.', { shot: 'spell' }],
    ['kid', 'Go, Wren!', { shot: 'wide' }],
    ['pruitt', 'Ten words. Let’s see that famous brain.', { shot: 'coach' }],
  ]);
  await practice('Bee practice');
  // ---- ten words: the bell rings itself, it rains candy, and the bleachers float
  shot('wide', false, 1.5); SND.ding(); await wait(0.6); SND.magic();
  rain = makeCandyRain(room.g, { x0: -6, x1: 6, z0: -5.5, z1: 3, top: room.H - 0.3, floorAt: (x, z) => { const b = room.bleach.position.y; for (let k = 3; k >= 0; k--) { const s = room.spots.seats[k], z0 = -7 + 1.6 + s.z - 0.25; if (Math.abs(x) < 5.5 && z > z0 && z < z0 + 0.5) return s.y + b; } return 0.04; } });
  tickers.add(rain.tick);
  tween(2.5, k => { room.bleach.position.y = k * 0.45; }).then(() => tickers.add(room.bob = (dt, t) => { room.bleach.position.y = 0.45 + Math.sin(t * 1.4) * 0.05; }));
  people.forEach(p => { if (p.parent === room.bleach) p.userData.A.talk = 1; });
  wren.userData.A.face = { surprised: 1, happy: 0.3 };
  await wait(3.2);
  await talk([
    ['kid', 'IT’S RAINING GUMDROPS!', { shot: 'wide' }],
    ['pruitt', 'That is not in the rulebook. I have read the rulebook. Twice.', { shot: 'coach' }],
    ['pruitt', 'Everybody stay seated. Especially the bleachers.'],
    ['wren', 'Ten words. A floating cat. A mouse hat. Candy weather.', { shot: 'spell', face: ['wren', { surprised: 0, happy: 0 }] }],
    ['wren', 'I need to talk to Mom and Dad. Tonight.'],
  ]);
  tickers.delete(room.bob); tickers.delete(rain.tick); rain.remove(); room.bleach.position.y = 0;
  wren.userData.A.face = null; save(3);
}

// ================================================================ 4. Thursday night, dinner, and the truth
async function sceneKitchen() {
  music.cue('porch');
  let mom, dad, bread, cat;
  await card('Thursday Night', 'Dinner at the Ashbys’', async () => {
    enter('kitchen'); clearPeople();
    const S = room.seats; place(wren, [S.wren[0], 0.58, S.wren[1], S.wren[2]], true, 0.145); seatOn(wren, S.wren[0], S.wren[1], 0.58, S.wren[2], { thigh: 0.06 });
    mom = await person(ADULT.mom, [S.mom[0], 0.49 - SIT_ADULT, S.mom[1]], S.mom[2], true); CAST.mom = { p: mom }; seatOn(mom, S.mom[0], S.mom[1], 0.49, S.mom[2], { thigh: 0.08 });
    dad = await person(ADULT.dad, [S.dad[0], 0.49 - SIT_ADULT, S.dad[1]], S.dad[2], true); CAST.dad = { p: dad }; seatOn(dad, S.dad[0], S.dad[1], 0.49, S.dad[2], { thigh: 0.08 });
    bread = makeBread(); bread.position.set(...room.spots.bread); bread.userData.S.from.copy(bread.position); bread.userData.S.ceil = room.H; room.g.add(bread); tickers.add(bread.tick); people.push(bread);
    cat = makeCat(); cat.position.set(-0.9, 0, 0.55); cat.rotation.y = 2.2; room.g.add(cat); tickers.add(cat.tick); people.push(cat); CAST.pudding = { p: cat };
    shot('open', true);
  });
  await talk([
    ['dad', 'Tonight’s bread is my best one yet. Sourdough, with a little extra... lift.', { shot: 'parents' }],
    ['mom', 'Ollie.'],
    ['dad', 'What? I’m only saying it’s a very ambitious loaf.'],
    ['wren', 'Mom. Dad. I need to tell you something, and you have to promise not to say it’s a coincidence.', { shot: 'spell' }],
    ['wren', 'Every time I spell ten words, something impossible happens. Pudding floated. Gus’s hat turned into a mouse. It rained candy in the gym. On the bleachers!'],
    [null, 'Mom and Dad looked at each other. It was the kind of look that has a whole conversation inside it.', { shot: 'parents', do: () => { mom.userData.A.look = 1.1; dad.userData.A.look = -0.75; mom.userData.A.face = { surprised: 0.35 }; dad.userData.A.face = { relaxed: 0.5 }; } }],
    ['dad', 'Well. Let’s test it, scientist. Ten words, right here at the table, and then dessert.', { do: () => { mom.userData.A.look = 0; dad.userData.A.look = 0; mom.userData.A.face = null; dad.userData.A.face = { happy: 0.6 }; } }],
    ['mom', 'Ollie, maybe not at the table...'],
    ['dad', 'Where else would we do science?'],
  ]);
  await practice('The dinner table test');
  // ---- ten words: the bread rises, and rises, and bonks the ceiling
  shot('bread', false, 2); SND.magic(); await wait(0.5);
  bread.userData.S.mode = 'puff'; bread.userData.S.t = 0; await wait(2.2);
  shot('ceiling', false, 1.2); await wait(2.6);
  wren.userData.A.face = { surprised: 1, happy: 0 };
  await talk([
    ['dad', 'Now THAT is what I call a rise. Get it? A rise?', { shot: 'parents' }],
    [null, 'Mom sighed the longest sigh in the history of sighs.'],
    ['mom', 'It’s time, isn’t it?'],
    ['dad', 'It’s time.'],
    ['mom', 'Wren, sweetheart. You’re not imagining any of it. Words listen to you. They listen to all of us Ashbys.', { face: ['wren', { surprised: 0.4, happy: 0 }] }],
    ['dad', 'Why do you think my bread always rises a little too eagerly? I talk to the dough. Very politely.'],
    ['mom', 'And the animals in the back room of my clinic? Not all of them are ordinary animals.'],
    ['wren', 'So magic is real. And it’s... spelling.', { shot: 'spell' }],
    ['mom', 'We’re spellwrights. It usually wakes up when you’re about eight. We wanted you to have a normal childhood first.', { shot: 'parents' }],
    ['wren', 'I have never had a normal anything.', { shot: 'spell', face: ['wren', { surprised: 0, happy: 0.6 }] }],
    ['dad', 'That’s true. You corrected the doctor’s spelling the day you were born.', { shot: 'parents' }],
    ['mom', 'She was four.'],
    ['dad', 'In spirit, she was born correcting it.'],
    [null, 'Just then, something tapped on the window.', { shot: 'window', do: () => { wren.userData.A.face = { surprised: 0.8, happy: 0 }; } }],
  ]);
  // ---- the paper crane from Quillmoor
  const crane = makeCrane(); const w = room.spots.window; crane.position.set(w[0], w[1], w[2] + 0.1); room.g.add(crane); tickers.add(crane.tick); people.push(crane);
  crane.userData.S.path = new THREE.CatmullRomCurve3([V3(w[0], w[1], w[2] + 0.1), V3(0.6, 1.9, -1.6), V3(-0.3, 1.6, -0.6), V3(-0.62, 0.95, -0.25), V3(-0.62, 0.81, -0.3)]); crane.userData.S.dur = 4; crane.userData.S.t = 0;
  SND.whoosh(); shot([[0.3, 1.5, 1.2], [-0.2, 1.3, -1.0]], false, 1.0); await wait(3.2); shot([[-0.3, 1.25, 0.6], [-0.62, 0.85, -0.3]], false, 1.5); await wait(1.4);
  await talk([
    ['dad', 'Oh! Right on time.', { shot: 'parents' }],
    ['mom', 'That’s from Quillmoor. Go on, open it.'],
  ]);
  crane.visible = false; await letter();
  wren.userData.A.face = { surprised: 0, happy: 0.9 };
  await talk([
    ['wren', 'Midnight. Tomorrow. On a train that leaves from a library.', { shot: 'spell' }],
    ['dad', 'I’ll pack snacks. Lots of snacks. Possibly a loaf.', { shot: 'parents' }],
    ['wren', 'But what about the District Bee?', { shot: 'spell' }],
    ['mom', 'Oh, sweetheart. Quillmoor has more spelling than you can imagine.', { shot: 'parents' }],
    ['pudding', 'Mrrp.', { shot: 'open', do: () => SND.meow() }],
  ]);
  save(4);
}
function letter() {
  return new Promise(res => {
    $('letter').classList.add('show'); SND.ding();
    $('letterClose').onclick = () => { $('letter').classList.remove('show'); setTimeout(res, 500); };
  });
}

// ================================================================ end of the prologue
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('endWords').textContent = n; $('end').classList.add('show');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- main loop
E.onUpdate((dt, t) => {
  tweens.forEach(f => f(dt)); tickers.forEach(f => f(dt, t));
  wren.tick(dt, t); people.forEach(p => p.tick && !tickers.has(p.tick) && p.tick(dt, t));
  camUpdate(dt);
  $('perf').textContent = E.Q.fps ? `${E.Q.fps} fps · ${E.Q.pr}x` : '';
});
// daylight rooms are far brighter than the candlelit Hall: raise the bloom threshold so faces don't glow
E.bloom.threshold = 0.95; E.bloom.strength = 0.35; E.scene.add(E.camera);

// a quiet establishing view behind the title: Wren's room
enter('bedroom'); place(wren, room.spots.wren); shot([[0.9, 1.3, 2.0], [-0.2, 1.1, -0.6]], true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(3, +jump)); // ?scene=0..3 for testing
music.cue('maple');   // the whole Prologue is the ordinary world: modern music throughout, the orchestra waits for magic
const RUN = [sceneBedroom, sceneClassroom, sceneGym, sceneKitchen];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 4 ? 'Continue the Prologue' : 'Begin the Prologue';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = from; i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 4 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__P = { E, R, wren, ui, cam, CAST, people, shot, enter, talk, play, RUN, get room() { return room; } };
