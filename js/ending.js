// The Ending, part one: The Inks Cup.
// The end-of-year feast in the Hall of Echoes. The house points are read, Starlight is last, and then the
// Archmistress gives out a few last points. Afterwards, alone by the Inking well, Vale tells Wren the secret
// of black ink and hands her a letter Grandma Rosalind left for the next Keeper.
// Part two (the train home) is home.js, on its own page so the iPad only ever holds one set of rooms.
// Bee words in the dialogue are wrapped in <b class="bee"> so they show in their own colour.
import { seatOn } from './seat.js?v=21';
import * as THREE from 'three';
import * as TX from './tex.js';
import { makeEngine } from './engine.js';
import { buildHall, TABLES } from './hall.js';
import { preloadChars, makePerson, bakePerson, crowd, HAIR } from './chars.js';
import { makeStory, V3, wait, SIT_ADULT } from './story.js?v=30';
import { makeToad, makeInkpup } from './creatures.js?v=2';
import { music } from './music.js?v=20';

const $ = id => document.getElementById(id);
const KEY = 'wren1-end';
const B = w => `<b class="bee">${w}</b>`;
document.body.classList.add('chapter');

$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">The Ending: <i>The Inks Cup</i></p>
  <p>The last feast of the year, a cup nobody expects Starlight to win, and the secret of black ink.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#ch8">Back to Chapter 8</a> · <a class="hallLink" href="#hall">Visit the Hall of Echoes</a>`;
$('hud').classList.add('hide');

// the house-points board and Grandma's letter are plain HTML, so they stay sharp and readable on an iPad
const css = document.createElement('style');
css.textContent = `
  #cup { position: fixed; left: 50%; top: 18px; transform: translate(-50%, -12px); width: min(560px, 86vw); z-index: 24; opacity: 0; transition: opacity .6s, transform .6s;
    background: rgba(18,12,30,.86); border: 1px solid #b89a5a; border-radius: 14px; padding: 12px 18px 10px; font-family: 'Cinzel', Georgia, serif; color: #f2e8d0; pointer-events: none; }
  #cup.show { opacity: 1; transform: translate(-50%, 0); }
  #cup h3 { margin: 0 0 8px; text-align: center; font-size: 15px; letter-spacing: .14em; color: #e8c46a; }
  #cup .row { display: grid; grid-template-columns: 118px 1fr 52px; align-items: center; gap: 10px; margin: 5px 0; font-size: 14px; }
  #cup .bar { height: 12px; border-radius: 6px; background: rgba(255,255,255,.08); overflow: hidden; }
  #cup .bar i { display: block; height: 100%; border-radius: 6px; transition: width 1.4s cubic-bezier(.3,.7,.2,1); }
  #cup .n { text-align: right; font-variant-numeric: tabular-nums; }
  #cup .row.win { color: #fff; text-shadow: 0 0 10px #b8d0ff; }
  #letter { position: fixed; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center; background: rgba(6,4,12,.55); opacity: 0; transition: opacity .8s; pointer-events: none; }
  #letter.show { opacity: 1; pointer-events: auto; }
  #letter .paper { width: min(560px, 88vw); max-height: 82vh; overflow: auto; padding: 28px 32px 22px; border-radius: 6px; color: #3a2a1a;
    background: linear-gradient(180deg, #f2e6c8, #e6d4ac); box-shadow: 0 14px 50px rgba(0,0,0,.6), inset 0 0 40px rgba(120,80,30,.25);
    font-family: 'Georgia', serif; font-size: 18px; line-height: 1.55; font-style: italic; transform: rotate(-0.6deg); }
  #letter .paper p { margin: 0 0 12px; }
  #letter .sign { text-align: right; margin-top: 6px; }
  #letter button { margin-top: 10px; }`;
document.head.appendChild(css);
const cupBox = document.createElement('div'); cupBox.id = 'cup'; document.body.appendChild(cupBox);
const letterBox = document.createElement('div'); letterBox.id = 'letter'; document.body.appendChild(letterBox);

const HOUSES = [['ember', 'Ember Ink', '#e8643a'], ['tide', 'Tide Ink', '#4a9ae8'], ['moss', 'Moss Ink', '#6ab85a'], ['star', 'Starlight', '#c8d8ff']];
const PTS = { ember: 412, tide: 380, moss: 365, star: 340 };
function drawCup(win) {
  const max = 520;
  cupBox.innerHTML = `<h3>THE INKS CUP</h3>` + HOUSES.map(([k, name, col]) =>
    `<div class="row${win === k ? ' win' : ''}" data-k="${k}"><span>${name}</span><span class="bar"><i style="width:${(PTS[k] / max * 100).toFixed(1)}%;background:${col}"></i></span><span class="n">${PTS[k]}</span></div>`).join('');
}
function bump(k, n) { PTS[k] += n; const row = cupBox.querySelector(`[data-k="${k}"]`); if (!row) return drawCup(); row.querySelector('i').style.width = (PTS[k] / 520 * 100).toFixed(1) + '%'; row.querySelector('.n').textContent = PTS[k]; }

// ---------------------------------------------------------------- the Hall, decorated for the last night of the year
const E = makeEngine($('c'));
$('loading').textContent = 'Lighting the candles...';
const hall = buildHall(E); const hallBanners = E.banners;
hall.quill.parent.position.y = -0.75;
hall.quill.parent.children.forEach(o => { if (o.isPointLight) { o.intensity = 1.6; o.distance = 5; } });
hall.quill.scale.setScalar(0.62);
hall.quill.parent.children.forEach(o => { if (o.isMesh && o.material.isMeshPhysicalMaterial) o.material.depthWrite = false; });
hall.front.intensity = 8;
hall.quill.traverse(o => { if (o.isMesh && o.material.emissiveIntensity > 0.5) o.material.emissiveIntensity = 0.35; });
const WELL = V3(0, 0.98, -17.5);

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
      // leave the four seats at the Starlight table free for Wren and her friends
      if (ink === 'star' && st.s < 0 && st.z > 6.2 && st.z < 10.4) return;
      v.matrices.push(new THREE.Matrix4().compose(new THREE.Vector3(st.x + st.s * 1.02, 0.36, st.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + (Math.random() - 0.5) * 0.25, 0)), new THREE.Vector3().setScalar(v.s))); });
    CROWD[ink] = crowd(E.scene, mine);
  }
}

const SH = {
  hallWide: [[0, 6.5, 24], [0, 3, -10]],
  feast: [[4.55, 1.95, 8.3], [2.2, 0.85, 8.3]],
  ada: [[3.05, 1.3, 6.95], [2.18, 1.05, 6.75]],
  wrenF: [[3.05, 1.3, 7.95], [2.18, 1.05, 7.8]],
  theo: [[3.05, 1.3, 8.95], [2.18, 1.05, 8.85]],
  mibs: [[3.05, 1.3, 10.0], [2.18, 1.05, 9.9]],
  cordelia: [[3.4, 1.7, 10.4], [1.2, 1.15, 7.6]],
  valeFar: [[-0.75, 2.4, -20.6], [-1.0, 2.25, -23.5]],
  valeHall: [[2.6, 3.0, -12.0], [-0.5, 2.0, -23.6]],
  cup: [[1.2, 2.35, -22.9], [0, 2.05, -24.9]],
  stars: [[2.4, 1.6, 12.4], [0, 9, -6]],
  well: [[2.3, 1.5, -16.9], [-0.1, 1.15, -17.1]],
  vale: [[-1.65, 1.5, -16.6], [-0.85, 1.42, -19.0]],
  wren: [[0.75, 1.15, -17.35], [0, 1.02, -16.5]],
  inks: [[0.7, 1.55, -19.6], [0, 1.35, -17.2]],
  two: [[2.6, 1.6, -15.6], [-0.4, 1.15, -17.8]],
};
const R = { hall: { g: hall.root, shots: SH, spots: {}, tick: (dt, t) => hall.update(dt, t) } };
const NAMES = {
  wren: ['Wren', '#e8c46a'], theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], cordelia: ['Cordelia', '#ff8a9a'],
  reginald: ['Sir Reginald', '#c8d870'], vale: ['Archmistress Vale', '#d8c8ff'], nightingale: ['Professor Nightingale', '#b8b8c8'],
  crowd: ['The whole Hall', '#e0d0ff'], comma: ['Comma', '#b8a8ff'],
};
const S = await makeStory(E, R, NAMES, { stage: hall });
E.banners = hallBanners;
const { wren, CAST, talk, card, enter, place, shot, person, addThing, clearPeople, walkTo, turnTo, tween, castSpell, ask } = S;
S.hooks.enter.push(() => { E.scene.add(wren); wren.userData.A.sit = 0; });
E.bloom.threshold = 0.92;
const fill = new THREE.PointLight(0xffe6d0, 1.2, 7, 1.5); fill.position.set(0.6, 0.6, 0); E.camera.add(fill);
const exposure = v => E.renderer.toneMappingExposure = v;

// ---------------------------------------------------------------- sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08, hz = 1500) { const a = ac(), b = a.createBuffer(1, Math.max(1, a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = hz; const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  chime(f = 784) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(f * m, i * 0.09, 1.4, 'triangle', 0.045)); },
  ting() { tone(1568, 0, 0.6, 'triangle', 0.05); tone(2093, 0.08, 0.7, 'sine', 0.03); },
  cheer(big = 1) { for (let k = 0; k < 18 * big; k++) hiss(k * 0.09, 0.3, 0.05 * big, 900 + Math.random() * 1600); for (let k = 0; k < 8; k++) tone(500 + Math.random() * 500, k * 0.18, 0.14, 'triangle', 0.02); },
  seal() { hiss(0, 0.3, 0.12, 2600); tone(330, 0.05, 0.5, 'triangle', 0.05, 660); },
  swirl() { tone(220, 0, 2.6, 'sine', 0.05, 440); tone(330, 0.3, 2.3, 'sine', 0.04, 660); hiss(0, 2.4, 0.04, 3000); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// a table cheers: its students bounce, its banners leap
function cheer(ink, big = 1) {
  const ms = CROWD[ink] || []; FX.cheer(big);
  tween(2.2 * big, (k, raw) => { const y = Math.abs(Math.sin(raw * Math.PI * 4 * big)) * 0.09 * (1 - raw); ms.forEach(m => m.position.y = y); }).then(() => ms.forEach(m => m.position.y = 0));
  const ti = TABLES.findIndex(T => T.ink === ink), fi = ['ember', 'tide', 'star', 'moss'].indexOf(ink);
  [hallBanners[fi], hallBanners[4 + ti]].forEach(b => { if (!b) return; b.amp = 0.5; tween(2.5, k => b.amp = 0.5 + (b.amp0 - 0.5) * k); });
}
const glowTex = TX.glowSprite('rgba(255,255,255,1)', 'rgba(255,240,200,0.5)');
function sparks(at, col = '#ffe0a0', n = 24, spread = 2.5, rise = 2) {
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(at); E.scene.add(s);
    const v = V3((Math.random() - 0.5) * spread, Math.random() * rise + 0.5, (Math.random() - 0.5) * spread);
    tween(1.6 + Math.random() * 0.8, (k2, raw) => { s.position.addScaledVector(v, 0.012); v.y -= 0.02; const sc = 0.12 + (1 - raw) * 0.14; s.scale.set(sc, sc, 1); s.material.opacity = 1 - raw; }).then(() => { E.scene.remove(s); s.material.dispose(); });
  }
}

// ---------------------------------------------------------------- the cast
const SEAT = { ada: 6.75, wren: 7.8, theo: 8.85, mibs: 9.9 }, BENCH_X = 3.2 - 1.02;
const onBench = (p, z) => seatOn(p, 2.24, z, 0.505, Math.PI / 2);   // bench centre and top, from hall.js
let toad = null, comma = null;
async function atTable() {
  for (const k of ['ada', 'theo', 'mibs']) { const p = await person(k, [BENCH_X, 0.36, SEAT[k]], Math.PI / 2, true, null, { ink: 'starlight' }); onBench(p, SEAT[k]); CAST[k] = { p }; }
  onBench(wren, SEAT.wren);
  toad = makeToad(); toad.scale.setScalar(0.9); CAST.theo.p.userData.attach('head', toad, V3(0, 0.24, 0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
  CAST.cordelia = { p: await person('cordelia', [1.2, 0, 13.5], Math.PI, false, null, { ink: 'ember' }) };
}
// the Inks Cup itself, on the head table
function makeCup() {
  const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#e8c060', metalness: 0.9, roughness: 0.25, emissive: '#3a2a08', emissiveIntensity: 0.4 });
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, y = t * 0.62; const r = t < 0.12 ? 0.16 - t * 0.5 : t < 0.42 ? 0.045 : 0.045 + Math.pow((t - 0.42) / 0.58, 0.7) * 0.2; pts.push(new THREE.Vector2(r, y)); }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 32), gold));
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 20, Math.PI * 1.3), gold); h.position.set(s * 0.24, 0.48, 0); h.rotation.z = s > 0 ? -0.6 : Math.PI + 0.6; g.add(h); }
  // four little jewels, one per house
  ['#e8643a', '#4a9ae8', '#c8d8ff', '#6ab85a'].forEach((c, i) => { const j = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8 })); const a = i / 4 * Math.PI * 2 + 0.4; j.position.set(Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17); g.add(j); });
  const L = new THREE.PointLight('#ffd890', 0.8, 3, 1.5); L.position.set(0, 0.9, 0.5); g.add(L); g.userData.L = L;
  return g;
}

// ================================================================ 1. The Inks Cup
async function sceneCup() {
  let vale, ngale, cup;
  music.cue('hall');
  await card('The Last Night of the Year', 'The Inks Cup', async () => {
    enter('hall'); clearPeople(); S.quill.visible = true; exposure(1.05); hall.flare.amt = 0;
    await atTable();
    vale = await person('vale', [-1.0, 0.9, -23.5], 0.15); CAST.vale = { p: vale };
    ngale = seatOn(await person('nightingale', [-2.2, 0.9, -26.3], 0, true), -2.2, -26.36, 1.725, 0);   // her chair on the dais CAST.nightingale = { p: ngale };
    cup = makeCup(); cup.scale.setScalar(0.8); cup.position.set(0, 1.82, -24.9); addThing(cup, hall.root);
    Object.assign(PTS, { ember: 412, tide: 380, moss: 365, star: 340 }); drawCup();
    shot('hallWide', true);
  });
  await talk([
    [null, 'On the last night of the year, the Hall of Echoes was set for the end-of-year ' + B('banquet') + ', and it was so full of candles that the ceiling of real stars could hardly be seen.', { shot: 'hallWide' }],
    [null, 'Up on the head table, in front of the Archmistress’s great chair, stood a tall golden ' + B('goblet') + ' with four little jewels on it.', { shot: 'cup' }],
    ['theo', 'Is that the Inks Cup? It’s so shiny. I want to drink pumpkin juice out of it.', { shot: 'theo' }],
    ['ada', 'Nobody drinks out of it, Theo. It goes to the house with the most points. Which is not going to be us.', { shot: 'ada' }],
    ['mibs', 'We lost forty points when the mice in my pocket got into the staff room. Twice.', { shot: 'mibs' }],
    ['vale', 'Another year gone. And what a year it has been.', { shot: 'valeFar', do: () => FX.ting() }],
    ['vale', 'The points stand as follows.', { do: () => cupBox.classList.add('show') }],
  ]);
  // the points, as they stand
  shot('valeHall', false, 1.0); await wait(1.5);
  await talk([
    ['vale', 'In fourth place, Starlight, with three hundred and forty. In third, Moss, with three hundred and sixty-five. In second, Tide, with three hundred and eighty.', { shot: 'valeHall' }],
    ['vale', 'And in first place, with four hundred and twelve points... Ember Ink.'],
  ]);
  cheer('ember', 1.2);
  await talk([
    ['cordelia', 'Obviously.', { shot: 'cordelia' }],
    ['vale', 'However. Some things happened this year that the points have not yet caught up with. So I have a few last ones to give out.', { shot: 'valeFar' }],
    ['vale', 'To Theo Okoro-Pemberton, for turning the thing he always got wrong into the thing that saved us all: thirty points.', { do: () => { bump('star', 30); FX.chime(660); cheer('star', 0.7); } }],
    ['theo', 'Me? ME? Sir Reginald, did you hear that? We did something RIGHT!', { shot: 'theo', face: ['theo', { happy: 1, surprised: 0.5 }] }],
    ['vale', 'To Mabel Castillo, for her kindness to five tortoises who had been sleeping for a hundred years: thirty points.', { shot: 'valeFar', do: () => { CAST.theo.p.userData.A.face = null; bump('star', 30); FX.chime(700); cheer('star', 0.7); } }],
    ['vale', 'To Ada Finch, for proving, once and for all, that rules are magic: thirty points.', { do: () => { bump('star', 30); FX.chime(740); cheer('star', 0.7); } }],
    ['ada', 'I am going to have that sentence framed.', { shot: 'ada', face: ['ada', { happy: 1 }] }],
    ['vale', 'To Cordelia Thorne, who guarded a door for a whole year and never once asked for thanks: twenty points, to Ember.', { shot: 'valeFar', do: () => { CAST.ada.p.userData.A.face = null; bump('ember', 20); FX.chime(620); cheer('ember', 0.7); } }],
    ['cordelia', 'I did ask for thanks. Nobody was listening.', { shot: 'cordelia' }],
    ['vale', 'And to Wren Ashby, for courage that was never once ' + B('reckless') + ', and for knowing that she did not have to be brave alone...', { shot: 'valeFar' }],
    ['vale', 'Sixty points.', { do: () => { bump('star', 60); FX.chime(880); } }],
  ]);
  // Starlight wins
  shot('valeHall', false, 1.0); await wait(1.6);
  cupBox.querySelector('[data-k="star"]').classList.add('win');
  await talk([
    [null, 'Ada did the sum out loud, very fast. Three hundred and forty, and thirty, and thirty, and thirty, and sixty...', { shot: 'feast' }],
    ['ada', 'Four hundred and ninety. Wren. WREN. That’s more than four hundred and thirty-two!', { shot: 'ada', face: ['ada', { surprised: 0.8 }] }],
    ['vale', 'Which means that the Inks Cup goes, for the first time in fifty years... to Starlight!', { shot: 'valeFar', do: () => { CAST.ada.p.userData.A.face = null; cheer('star', 1.6); } }],
  ]);
  cheer('star', 1.6); hall.flare.col.set('#c8d8ff'); hall.flare.amt = 0.5; hall.flare.rise = 0.5;
  tween(1.6, k => { cup.position.y = 1.82 + Math.sin(k * Math.PI) * 0.3; cup.rotation.y = k * Math.PI * 2; });
  await talk([
    ['mibs', 'WE WON! We actually WON! I’m going to cry! I’m already crying!', { shot: 'mibs', face: ['mibs', { happy: 1 }] }],
    ['vale', 'Wren. Every year, the winning house lights the last feast. Would you do us the honour?', { shot: 'valeFar', do: () => { CAST.mibs.p.userData.A.face = null; } }],
    ['wren', 'Me? In front of everybody?', { shot: 'wrenF', face: ['wren', { surprised: 0.6 }] }],
    ['theo', 'Go on. We’ll be right here. We’re always right here.', { shot: 'theo', do: () => { wren.userData.A.face = null; } }],
  ]);
  cupBox.classList.remove('show');
  // the feast spell: a Blaze, eight words
  let lit = false;
  await castSpell(8, 'Light the last feast!', {
    shot: 'stars',
    onCast: (n, T, ok) => { if (!ok || lit) return; lit = true; FX.chime(990); hall.flare.col.set('#ffd890'); hall.flare.amt = 1; hall.flare.rise = 1;
      for (const T2 of TABLES) sparks(V3(T2.x, 2.5, 4), '#ffd890', 22, 4, 3); sparks(V3(0, 4, -18), '#ffffff', 30, 5, 3); },
    weak: () => `The candles flicker, but don’t catch. A <b>Blaze</b> needs <b>8</b> words in a row!`,
  });
  await wait(1.2); ['ember', 'tide', 'star', 'moss'].forEach((k, i) => setTimeout(() => cheer(k, 1), i * 250));
  await talk([
    [null, 'Every candle in the Hall flared up gold, and then a thousand tiny words of light went spinning up into the stars, and every single table cheered. Even Ember.', { shot: 'stars' }],
    ['cordelia', 'That was fine, I suppose. For a Starlight.', { shot: 'cordelia' }],
    ['mibs', 'She means it was the best thing she’s ever seen.', { shot: 'mibs' }],
    ['cordelia', 'I mean exactly what I said. ...It was the best thing I’ve ever seen.', { shot: 'cordelia' }],
  ]);
  hall.flare.amt = 0.3; save(1);
}

// ================================================================ 2. The secret of black ink
function inkOrbs() {
  const cols = ['#ff6a3a', '#4a9aff', '#d8e4ff', '#6ad85a'], orbs = cols.map(c => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.scale.setScalar(0.48); E.scene.add(s); S.people.push(s); return s; });
  const black = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshStandardMaterial({ color: '#0a0812', roughness: 0.15, metalness: 0.3, emissive: '#2a1a5a', emissiveIntensity: 0 }));
  black.visible = false; E.scene.add(black); S.people.push(black);
  const stars = []; for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.scale.setScalar(0.04); s.userData = { a: Math.random() * 6.3, b: Math.random() * 6.3, r: 0.15 + Math.random() * 0.05 }; E.scene.add(s); S.people.push(s); stars.push(s); }
  let mode = 'off', t0 = 0; const C = V3(WELL.x, 1.55, WELL.z);
  const tick = (dt, t) => {
    if (mode === 'rise') { orbs.forEach((o, i) => { const a = i / 4 * Math.PI * 2 + t * 0.8; o.position.set(C.x + Math.cos(a) * 0.55, C.y + Math.sin(t * 1.6 + i) * 0.08, C.z + Math.sin(a) * 0.55); }); }
    if (mode === 'mix') { const k = Math.min(1, (t - t0) / 3); orbs.forEach((o, i) => { const a = i / 4 * Math.PI * 2 + t * (0.8 + k * 4); const r = 0.55 * (1 - k); o.position.set(C.x + Math.cos(a) * r, C.y, C.z + Math.sin(a) * r); o.material.opacity = 1 - k * 0.8; }); if (k >= 1) { mode = 'black'; black.visible = true; } }
    if (mode === 'black') { orbs.forEach(o => o.material.opacity *= 0.9); black.position.copy(C); black.position.y += Math.sin(t * 1.4) * 0.03; black.material.emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.2;
      stars.forEach(s => { const u = s.userData; u.a += dt * 0.7; s.position.set(C.x + Math.cos(u.a) * Math.cos(u.b) * u.r, black.position.y + Math.sin(u.b + u.a * 0.3) * u.r, C.z + Math.sin(u.a) * Math.cos(u.b) * u.r); s.material.opacity = 0.9; }); }
  };
  S.extra.add(tick);
  return { rise() { mode = 'rise'; tween(1.2, k => orbs.forEach(o => o.material.opacity = k)); }, mix(t) { t0 = performance.now() / 1000; mode = 'mix'; } , get mode() { return mode; } };
}
function showLetter() {
  return new Promise(res => {
    letterBox.innerHTML = `<div class="paper">
      <p>My darling Wren,</p>
      <p>If you are reading this, then the Silent Door is open, and you did not open it alone. Good. That was the hardest part, and you have already done it.</p>
      <p>I am sorry I never told you about ink and quills and Keepers. I wanted you to have an ordinary childhood first, with toast and puddles and library books. I hope you had a lovely one.</p>
      <p>There are seven more doors, and seven more words, and someone hungry who wants every one of them. The next door is closer to home than you think. Look for the word that every grandmother keeps.</p>
      <p>Be brave. Be kind. Check your spelling.</p>
      <p class="sign">All my love, always,<br>Grandma Rosalind</p>
      <div style="text-align:center"><button class="btn" id="foldLetter">Fold the letter</button></div></div>`;
    letterBox.classList.add('show');
    $('foldLetter').onclick = () => { letterBox.classList.remove('show'); setTimeout(res, 700); };
  });
}
async function sceneInk() {
  let vale;
  music.cue('memory', { fade: 2.5 });
  await card('After the Feast', 'The Secret of Black Ink', async () => {
    enter('hall'); clearPeople(); S.quill.visible = true; exposure(0.95); hall.flare.amt = 0;
    place(wren, [0, 0, -16.55, Math.PI]);
    vale = await person('vale', [-0.9, 0, -19.0], 0.25); CAST.vale = { p: vale };
    comma = makeInkpup('#1c1430'); comma.scale.setScalar(0.85); comma.position.set(0.45, 0.05, -16.2); comma.rotation.y = Math.PI - 0.4; addThing(comma, null, 'comma');
    shot('two', true);
  });
  const orbs = inkOrbs();
  await talk([
    [null, 'Later, when the plates were empty and the candles were burning low, the Archmistress asked Wren to stay behind for a moment.', { shot: 'two' }],
    [null, 'They stood together beside the Inking well, where it had all begun.'],
    ['vale', 'You have been wanting to ask me something all year, I think.', { shot: 'vale' }],
    ['wren', 'Why is my ink black? Everybody else’s is a colour. Mine looks like a hole in the night.', { shot: 'wren' }],
    ['vale', 'Watch.', { shot: 'vale' }],
  ]);
  FX.swirl(); orbs.rise(); shot('inks', false, 1.2); await wait(2.4);
  await talk([
    [null, 'Four little lights rose out of the well: Ember red, Tide blue, Starlight silver and Moss green. They circled one another, faster and faster.', { shot: 'inks' }],
  ]);
  orbs.mix(); FX.swirl(); await wait(3.6);
  await talk([
    [null, 'And then they ran together into one small, shining drop of black, with tiny stars turning inside it.', { shot: 'inks' }],
    ['vale', 'Black ink is not the absence of colour, Wren. It is every colour at once. Ember’s courage, Tide’s wisdom, Starlight’s curiosity, Moss’s kindness. All of them, in one drop.', { shot: 'vale' }],
    ['vale', 'That is what a Keeper is. Not a member of one house, but a friend to all four. Your grandmother’s ink was black too.'],
    ['wren', 'So I don’t have to choose? I can be a little bit of everything?', { shot: 'wren', face: ['wren', { happy: 0.6 }] }],
    ['vale', 'You already are. That is why the Door chose you.', { shot: 'vale', do: () => { wren.userData.A.face = null; } }],
    ['vale', 'Rosalind left something with me, a long time ago. She made me promise to give it to the next Keeper, and only if the Door was opened.'],
    [null, 'The Archmistress held out an old envelope, sealed with black wax. The seal had a word pressed into it, but the letters had worn away.', { shot: 'two' }],
    ['vale', 'A Keeper’s letter opens only for the right word. Rosalind always said the most important thing a Keeper can do is this.', { shot: 'vale' }],
  ]);
  await ask('remember', 'Spell the word to open Grandma’s letter: what a Keeper must always do', tries => tries < 2 ? 'Rosalind said a Keeper must never forget. The opposite of forget is...' : 'It’s spelled <b>remember</b>: r-e-m-e-m-b-e-r.', 'wren');
  FX.seal();
  await showLetter();
  await talk([
    ['wren', '“The next door is closer to home than you think.” What does that mean?', { shot: 'wren' }],
    ['vale', 'I expect you will find out. You have a whole summer to think about it. But not tonight.', { shot: 'vale' }],
    ['vale', 'Tonight, go and find your friends. I believe Mister Okoro-Pemberton is trying to spell ' + B('casserole') + ' and has made a rather confused cassowary instead.'],
    [null, 'Wren laughed, and tucked Grandma’s letter safely inside her robe, right next to Grandma’s quill. Then she ran to find them.', { shot: 'two' }],
  ]);
  save(2);
}

// ---------------------------------------------------------------- end of part one
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">THE INKS CUP</div><h2>Next: The Lantern Line Home</h2>
    <p>The last train of the year, a sloth with a snack cart, and two people waiting on the platform. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#home">Ride the Lantern Line home</a><button class="btn ghost" id="again">Play this part again</button></div>`;
  $('end').classList.add('show'); music.cue('theme');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

enter('hall'); shot('hallWide', true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(1, +jump));
music.cue('hall');
const RUN = [sceneCup, sceneInk];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 2 ? 'Continue the Ending' : 'Begin the Ending';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = Math.min(from, RUN.length - 1); i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 2 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__CE = { E, R, S, RUN, play, PTS };
