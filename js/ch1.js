// Chapter 1: The Lantern Line.
// At midnight the old town library grows a door that wasn't there. Wren casts her first real spell, buys a
// ticket by spelling her name backwards, meets Theo, Mibs and Ada on a train that runs on spelled words,
// and crosses Lake Inkwell by lantern-boat to see Quillmoor for the first time.
import * as THREE from 'three';
import { makeEngine } from './engine.js';
import { seatOn } from './seat.js?v=24';
import { holdBook, makeBackpack } from './trainprops.js?v=11';
import { makeStory, V3, wait } from './story.js?v=34';
import { buildRooms1 } from './rooms1.js?v=27';
import { makeToad, makeSloth, makeSnackCart, makePuddleWhale, makeStagBeetle } from './creatures.js?v=2';
import { SND } from './props.js?v=1';
import { music } from './music.js?v=23';

const $ = id => document.getElementById(id);
const KEY = 'wren1-ch1';
document.body.classList.add('chapter');

// ---------------------------------------------------------------- title card
$('title').querySelector('.card').innerHTML = `
  <div class="series">THE WREN ASHBY BOOKS · ONE</div>
  <h1>Wren Ashby</h1><h2>and the Silent Door</h2>
  <p class="pro">Chapter 1: <i>The Lantern Line</i></p>
  <p>At midnight, the old town library opens a door that wasn't there. Beyond it, a steam train that runs on spelled words is waiting to carry Wren to Quillmoor.</p>
  <div class="btns"><button class="btn" id="start" disabled>Loading...</button><button class="btn ghost hide" id="restart">Start over</button></div>
  <a class="hallLink" href="#prologue">Back to the Prologue</a> · <a class="hallLink" href="#ch2">Chapter 2: The Inking</a>`;
$('hud').classList.add('hide');

const E = makeEngine($('c'));
$('loading').textContent = 'Stoking the boiler...';
const R = buildRooms1();
const NAMES = {
  wren: ['Wren', '#e8c46a'], mom: ['Mom', '#9fe0c8'], dad: ['Dad', '#ffb07a'], librarian: ['Mrs. Okafor-Lind', '#c8b0ff'], bell: ['Mr. Bellweather', '#9fc0ff'],
  theo: ['Theo', '#a8e08a'], mibs: ['Mibs', '#ff9a7a'], ada: ['Ada', '#9fe0ff'], cordelia: ['Cordelia', '#ff8a9a'], reginald: ['Sir Reginald', '#c8d870'], sloth: ['The snack-cart sloth', '#d8b890'],
};
const S = await makeStory(E, R, NAMES);
const { wren, CAST, talk, card, enter, place, shot, person, addThing, clearPeople, walkTo, turnTo, tween, castSpell, ask } = S;
E.bloom.threshold = 0.9;
// every scene starts with Wren back in the world (the lake puts her in a boat) and fog only on the lake
S.hooks.enter.push(name => { E.scene.add(wren); wren.userData.A.sit = 0; if (name !== 'lake') E.scene.fog = null; });

// ---------------------------------------------------------------- a few extra sounds
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, t0, dur, type = 'sine', vol = 0.1, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function hiss(t0, dur, vol = 0.08) { const a = ac(), b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500; const g = a.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const FX = {
  bong(n = 12) { for (let k = 0; k < n; k++) { tone(196, k * 0.55, 1.6, 'sine', 0.14); tone(392, k * 0.55, 1.0, 'triangle', 0.04); tone(147, k * 0.55, 2, 'sine', 0.06); } },
  whistle() { tone(740, 0, 1.4, 'square', 0.025); tone(932, 0, 1.4, 'square', 0.02); tone(1110, 0.02, 1.3, 'sine', 0.05); hiss(0, 1.4, 0.05); },
  chuff(n = 8, gap = 0.4) { for (let k = 0; k < n; k++) hiss(k * gap, 0.25, 0.09); },
  croak() { tone(140, 0, 0.18, 'sawtooth', 0.06, 90); tone(120, 0.22, 0.22, 'sawtooth', 0.06, 80); },
  ticket() { tone(1200, 0, 0.08, 'square', 0.03); tone(900, 0.1, 0.08, 'square', 0.03); tone(1568, 0.25, 0.4, 'triangle', 0.06); },
  poof() { hiss(0, 0.5, 0.12); tone(600, 0, 0.3, 'sine', 0.05, 1200); },
  creak() { tone(180, 0, 0.5, 'sawtooth', 0.025, 260); tone(140, 0.25, 0.4, 'triangle', 0.03, 110); hiss(0, 0.5, 0.03, 600); },
  splash() { hiss(0, 1.4, 0.14); tone(90, 0, 0.8, 'sine', 0.12, 50); },
};
const save = n => { try { localStorage.setItem(KEY, JSON.stringify({ scene: n })); } catch (e) {} };

// ================================================================ 1. The old town library, one minute to midnight
async function sceneLibrary() {
  music.cue('porch');   // still the ordinary world, until midnight strikes
  let mom, dad, lib; const room = R.library, D = room.door.userData;
  await card('Friday, 11:59 at Night', 'The old town library, Maple Street', async () => {
    enter('library'); clearPeople(); S.quill.visible = false; place(wren, room.spots.wren);
    Object.assign(D, { outline: 0, appear: 0, open: 0, lit: 0 }); room.clock.minH.rotation.z = 0.1;
    mom = await person('mom', room.spots.mom.slice(0, 3), room.spots.mom[3]); CAST.mom = { p: mom };
    dad = await person('dad', room.spots.dad.slice(0, 3), room.spots.dad[3]); CAST.dad = { p: dad };
    lib = await person('librarian', room.spots.librarian.slice(0, 3), room.spots.librarian[3]); CAST.librarian = { p: lib };
    shot('open', true);
  });
  await talk([
    [null, 'The old town library closed at six o’clock every evening. Everybody knew that. Everybody except, it seemed, the librarian.'],
    ['librarian', 'Right on time, Ashbys. One minute to midnight.', { shot: 'librarian' }],
    ['wren', 'Mrs. Okafor-Lind? You knew? You’re a... you’re a...', { shot: 'wren', face: ['wren', { surprised: 0.8, happy: 0 }] }],
    ['librarian', 'A spellwright? Since I was your age. Who do you think shelves the books that fly?', { shot: 'librarian' }],
    ['dad', 'She also has the most reasonable overdue fines in town. Very fair. Very fine. Fine-ly tuned.', { shot: 'group' }],
    ['mom', 'Ollie.'],
  ]);
  wren.userData.A.face = null;
  // ---- midnight
  shot('clock', false, 1.2); await wait(1.0); await tween(1.2, k => { room.clock.minH.rotation.z = 0.1 * (1 - k); }); FX.bong(12); music.cue('mystery', { fade: 3 }); await wait(2.2);
  shot('door', false, 0.9); await tween(2.5, k => { D.outline = k; }); SND.magic();
  await talk([
    ['wren', 'There was never a door there. I’ve counted those shelves. Twice.', { shot: 'wren', face: ['wren', { surprised: 1, happy: 0 }] }],
    ['librarian', 'It only appears for one minute a year, and only for a spellwright. And before it lets you through, it wants to see some real magic.', { shot: 'librarian' }],
    ['librarian', 'No more ten words just for fun, Wren. Spell <b>four</b> words in a row, and the magic goes somewhere. That is a spell. Keep going past four, and the spell grows.'],
    ['librarian', 'And every spellwright needs a quill. This one belonged to your grandmother Rosalind. I’ve kept it safe for a very long time.', { do: () => { lib.userData.A.talk = 1; } }],
  ]);
  // the quill passes to Wren with a little sparkle
  S.quill.visible = true; SND.magic(); { const tp = new THREE.Vector3(); wren.userData.wandTip.getWorldPosition(tp); S.fx.trail('#e8d8ff'); }
  wren.userData.A.face = { surprised: 0.3, happy: 0.8 };
  await talk([
    ['mom', 'Mom’s quill. Oh. It still remembers her. Look how it glows for you.', { shot: 'group' }],
    ['wren', 'It’s warm. Like it’s happy to see me.', { shot: 'wren' }],
    ['librarian', 'Warm up your magic first. Then spell four words in a row and press <b>Cast!</b> Or keep going, if you’re feeling brave. Light the lantern over that door.', { shot: 'librarian' }],
  ]);
  wren.userData.A.face = null;
  await castSpell(4, 'Light the door lantern', { onCast: (n, T, ok) => { if (!ok) return; setTimeout(() => { shot('door', false, 1.2); tween(2.4, k => { D.appear = k; }); setTimeout(() => tween(1.2, k => { D.lit = k; }), 1500); }, 600); } });
  await wait(1.6); FX.poof();
  await tween(2.2, k => { D.open = k; D.outline = 1 - k; });
  wren.userData.A.face = { surprised: 0.2, happy: 1 };
  await talk([
    ['wren', 'I did it. I did a <b>spell</b>. A real one!', { shot: 'wren' }],
    ['dad', 'That’s my girl! First try! Somebody write this down. Somebody write it down in pen!', { shot: 'group' }],
    ['librarian', 'Down the stairs, dear. Mind the seventh step. It’s ticklish.', { shot: 'librarian' }],
  ]);
  wren.userData.A.face = null;
  shot('open', false, 0.8); walkTo(mom, -0.5, -3.6, 0.9); walkTo(dad, 0.6, -3.5, 0.9); await walkTo(wren, 0, -4.0, 0.9);
  save(1);
}

// ================================================================ 2. Platform Midnight
async function scenePlatform() {
  music.cue('theme');
  let mom, dad, bell, theo, toad; const room = R.platform, T = room.train, TS = T.userData.S;
  await card('Platform Midnight', 'Down the ticklish stairs, under the library', async () => {
    enter('platform'); clearPeople(); S.quill.visible = true; place(wren, room.spots.wren);
    T.position.x = 70; TS.speed = 0; TS.steam = 0.5; T.userData.setLamp(1);
    mom = await person('mom', room.spots.mom.slice(0, 3), room.spots.mom[3]); CAST.mom = { p: mom };
    dad = await person('dad', room.spots.dad.slice(0, 3), room.spots.dad[3]); CAST.dad = { p: dad };
    bell = await person('bellweather', room.spots.booth.slice(0, 3), room.spots.booth[3]); CAST.bell = { p: bell };
    shot('open', true);
  });
  await talk([
    [null, 'At the bottom of the stairs (the seventh step really was ticklish) there was a whole train station that nobody in town knew about.'],
    ['wren', 'A <b class="bee">subterranean</b> train station. Under the library. Under <i>my</i> library!', { shot: 'group', face: ['wren', { surprised: 0.6, happy: 0.7 }] }],
    ['dad', 'Smell that? Steam and old books. Best smell in the world. After bread, obviously.'],
    ['bell', 'Evening, miss! Over here, please. First trip on the Lantern Line?', { shot: 'booth', do: () => { wren.userData.A.face = null; } }],
  ]);
  walkTo(wren, ...room.spots.window.slice(0, 1), room.spots.window[2], 1.0).then(() => turnTo(wren, 0)); await wait(1.8);
  await talk([
    ['wren', 'Yes, sir. My very first.', { shot: 'ticket' }],
    ['bell', 'Then you’ll need a ticket. The price is the usual: your name, spelled <b>backwards</b>.', { shot: 'booth' }],
    ['bell', 'The old girl likes to know who’s riding her, you see. And she reads from the back of the train.'],
  ]);
  await ask('nerw', 'Spell WREN backwards', n => n === 1 ? 'Not quite! Start with the <b>last</b> letter of WREN.' : 'Try it one letter at a time: <b>N</b>, then <b>E</b>, then...', 'ticket');
  FX.ticket();
  await talk([
    ['bell', 'N, E, R, W. Lovely! A nice, crisp name. Here’s your ticket. Don’t lose it, it bites.', { shot: 'booth' }],
    ['wren', 'Tickets bite?', { shot: 'ticket', face: ['wren', { surprised: 0.7, happy: 0 }] }],
    ['bell', 'Only the lost ones. Ah! Here she comes now.', { shot: 'booth' }],
  ]);
  wren.userData.A.face = null; walkTo(wren, -0.6, 0.9, 1.0);
  // ---- the train rolls in, puffing letters
  shot('arrive', false, 1.0); FX.whistle(); TS.steam = 1; TS.speed = 14;
  const x0 = 70, x1 = -6; FX.chuff(14, 0.35);
  await tween(5.5, (k, raw) => { const e = 1 - Math.pow(1 - raw, 2.4); T.position.x = x0 + (x1 - x0) * e; TS.speed = 14 * Math.pow(1 - raw, 1.4); });
  TS.speed = 0; hissOut(); shot('steam', false, 1.0); await wait(2.0);
  await talk([
    ['wren', 'The steam! It’s made of <b>letters</b>!', { shot: 'group', face: ['wren', { surprised: 0.8, happy: 0.8 }] }],
    ['bell', 'Course it is. She runs on spelled words. Every word you lot spell on board keeps her fire going. So spell well, and spell often!', { shot: 'booth' }],
  ]);
  wren.userData.A.face = null;
  // ---- Theo, late, with a toad on his head
  theo = await person('theo', room.spots.stairs, 0); CAST.theo = { p: theo };
  toad = makeToad(); toad.scale.setScalar(0.9); theo.userData.attach('head', toad, V3(0, 0.24, 0.0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
  shot('theo', false, 1.4); walkTo(theo, -2.9, 0.8, 2.6); FX.croak();
  await talk([['theo', 'Wait! Wait for me! Sir Reginald, please stop croaking at the conductor!', { shot: 'theo' }]]);
  await wait(0.6); await turnTo(theo, Math.PI / 2 - 0.1); FX.croak();
  await talk([
    ['reginald', 'Croak.', { shot: [[-2.25, 1.3, 0.5], [-2.9, 1.12, 0.8]] }],
    ['theo', 'Hi. Sorry. I’m Theo. This is Sir Reginald. He’s a toad. And a knight. A toad knight. He doesn’t like trains.', { shot: [[-1.95, 1.15, 0.35], [-2.9, 1.0, 0.8]] }],
    ['wren', 'I’m Wren. Do you want to find a compartment together?', { shot: 'wren' }],
    ['theo', 'Yes. Yes, please. Absolutely, yes. Sir Reginald also says yes.', { shot: [[-1.95, 1.15, 0.35], [-2.9, 1.0, 0.8]] }],
  ]);
  // ---- goodbyes
  await turnTo(wren, Math.PI - 0.5);
  await talk([
    ['mom', 'Write to us, sweetheart. A paper crane always finds its way home.', { shot: 'group' }],
    ['dad', 'And I packed you a loaf. If it starts to rise, just tell it a joke. It loves my jokes.'],
    ['wren', 'Nobody loves your jokes, Dad.', { face: ['wren', { happy: 0.7 }] }],
    ['dad', 'The bread does.'],
    ['wren', 'I love you. Both of you.'],
    ['mom', 'We love you more than all the words in the dictionary.'],
    ['wren', 'There are about four hundred and seventy thousand.'],
    ['mom', 'Then more than that.'],
    ['bell', 'All aboard the Lantern Line! Next stop, Lake Inkwell!', { shot: 'train', do: () => { FX.whistle(); wren.userData.A.face = null; } }],
  ]);
  // the first carriage's door swings open; Theo and Wren climb aboard, and it shuts behind them
  { const DX = T.position.x + T.userData.door.x; shot([[DX - 3.4, 1.6, 1.4], [DX - 0.6, 1.1, -1.9]], false, 1.0); FX.creak();
    await tween(0.9, k => T.userData.door.open(1 - Math.pow(1 - k, 2)));
    const board = async (p, delay) => { await wait(delay); await walkTo(p, DX - 0.2, -0.9, 1.8); await walkTo(p, DX, -1.3, 1.0); await walkTo(p, DX, -2.4, 1.0); };   // inside the carriage, out of sight
    await Promise.all([board(theo, 0), board(wren, 0.7)]);
    FX.creak(); await tween(0.6, k => T.userData.door.open(1 - k)); }
  save(2);
  function hissOut() { FX.chuff(3, 0.25); TS.steam = 0.7; }
}

// ================================================================ 3. A compartment on the Lantern Line
async function sceneTrain() {
  music.cue('journey');
  let theo, mibs, ada, cordelia, toad, sloth, cart; const room = R.compartment, C = room.C;
  const sit = (p, sp) => seatOn(p, Math.sign(sp[0]) * 0.93, sp[2], 0.48, sp[3]);   // hips on the bench, knees over its edge
  let read, beetle;
  await card('The Lantern Line', 'Somewhere past the edge of the map', async () => {
    enter('compartment'); clearPeople(); S.quill.visible = true; C.tunnel = 0; C.lamps = 1; C.speed = 0.05;
    sit(wren, room.spots.wren);
    theo = sit(await person('theo', room.spots.theo.slice(0, 3), room.spots.theo[3], true), room.spots.theo); CAST.theo = { p: theo };
    toad = makeToad(); toad.scale.setScalar(0.9); theo.userData.attach('head', toad, V3(0, 0.24, 0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
    ada = sit(await person('ada', room.spots.ada.slice(0, 3), room.spots.ada[3], true), room.spots.ada); CAST.ada = { p: ada };
    mibs = sit(await person('mibs', room.spots.mibs.slice(0, 3), room.spots.mibs[3], true), room.spots.mibs); CAST.mibs = { p: mibs };
    read = holdBook(ada); S.extra.add(read.tick);                          // "reading a very thick book"
    const bag = addThing(makeBackpack()); bag.position.set(1.02, 0.48, -0.05); bag.rotation.y = -Math.PI / 2;   // "talking to her backpack"
    beetle = addThing(makeStagBeetle()); beetle.scale.setScalar(0.8); beetle.position.set(1.0, 0.765, -0.05); beetle.rotation.y = -Math.PI / 2 + 0.5; S.lookAt(mibs, beetle); mibs.userData.A.talk = 1;
    sloth = addThing(makeSloth(), null, 'sloth'); sloth.position.set(room.spots.sloth[0] - 0.9, 0, room.spots.sloth[2]); sloth.rotation.y = Math.PI / 2; sloth.scale.setScalar(0.95);
    cart = addThing(makeSnackCart()); cart.position.set(room.spots.sloth[0], 0, room.spots.sloth[2]); cart.rotation.y = Math.PI / 2; cart.scale.setScalar(0.85);
    shot('open', true);
  });
  // the sloth's very slow approach, for the whole scene
  const crawl = dt => { sloth.position.x += dt * 0.02; cart.position.x += dt * 0.02; }; S.extra.add(crawl);
  await talk([
    [null, 'The only compartment with any room left had two girls in it already. One was reading a very thick book. The other was talking to her backpack.'],
    ['mibs', 'Don’t mind him. He’s just a beetle. A big one. Very friendly. Mostly.', { shot: 'mibs', do: () => S.lookAt(mibs, null) }],
    ['mibs', 'I’m Mibs! Well, Mabel Castillo, but call me Mibs or I won’t answer. Is that a TOAD? Can I hold him? Does he bite? I hope he bites a little.'],
    ['theo', 'He’s a knight. Knights don’t bite. Usually.', { shot: 'theo' }],
    ['reginald', 'Croak.', { do: () => FX.croak() }],
    ['ada', 'Rule nine of the Lantern Line: no creatures larger than a breadbox in the compartments.', { shot: 'ada' }],
    ['mibs', 'Rule ten: nobody likes rule nine.', { shot: 'mibs' }],
    ['ada', 'There is no rule ten. I’m Ada Finch. I’ve read all forty-one rules. Twice.', { shot: 'ada' }],
    ['wren', 'Twice is the right number. I read the dictionary twice.', { shot: 'wren' }],
    [null, 'Ada looked up from her book for the very first time.', { shot: 'ada', do: () => read.lookUp() }],
    ['ada', 'Which edition?'],
    ['wren', 'The big unabridged one. With the drawing of the octopus on page...', { shot: 'wren' }],
    ['ada', '...one thousand, two hundred and six.', { shot: 'ada' }],
    ['wren', 'And the plural is <i>octopuses</i>.', { shot: 'wren' }],
    ['ada', 'Not <i>octopi</i>. That’s a mistake. The word is Greek, not Latin.', { shot: 'ada' }],
    ['wren', 'So if anything, it would be <i>octopodes</i>.', { shot: 'wren' }],
    ['ada', 'Which nobody says.', { shot: 'ada' }],
    ['wren', 'Which <i>I</i> say.', { shot: 'wren', face: ['wren', { happy: 0.9 }] }],
    ['theo', 'Are you two the same person?', { shot: 'theo' }],
    [null, 'Wren and Ada looked at each other. Two kids who always finished the test first. Two kids who were always told to wait quietly. Something clicked, like a key turning in a lock.', { shot: 'friends', do: () => { S.lookAt(wren, ada); S.lookAt(ada, wren); wren.userData.A.face = { happy: 0.8 }; ada.userData.A.face = { happy: 0.7, surprised: 0.2 }; } }],
  ]);
  wren.userData.A.face = null; ada.userData.A.face = null; S.lookAt(wren, null); S.lookAt(ada, null);
  // ---- Theo's homophone trouble
  await talk([
    ['theo', 'I’m starving. Watch this, I’ve been practicing. One <b>pear</b>, please!', { shot: 'theo' }],
  ]);
  theo.userData.A.cast = 1.4; await wait(0.8); SND.magic(); FX.poof();
  const socks = makeSocks(); socks.position.set(-0.9, 2.0, 0.45); room.g.add(socks); S.people.push(socks);
  await tween(0.9, k => { socks.position.y = 2.0 - k * 1.35; socks.rotation.z = k * 4; });
  await talk([
    ['mibs', 'Ha! That’s not a pear. That’s a <b>pair</b>. Of SOCKS!', { shot: 'mibs', do: () => { mibs.userData.A.talk = 1; } }],
    ['theo', 'It’s always like this. I ask for a pear, I get a pair. Last week I wanted a little <b>horse</b>, and I was <b>hoarse</b> for a week.', { shot: 'theo' }],
    ['wren', 'Homophones! Words that sound the same but are spelled differently. Your magic hears the sound, not the spelling.', { shot: 'wren' }],
    ['theo', 'So it’s not my fault?', { shot: 'theo' }],
    ['ada', 'It is partly your fault.', { shot: 'ada' }],
  ]);
  // ---- the snack cart
  await talk([
    ['sloth', 'Snaaaaacks... from the caaaart...', { shot: 'corridor' }],
    ['mibs', 'SNACKS!', { shot: 'mibs' }],
    ['ada', 'At that speed, she’ll get here sometime next Tuesday.', { shot: 'ada' }],
    ['sloth', 'Snaaaaa...', { shot: 'corridor' }],
  ]);
  // ---- Cordelia at the door
  cordelia = await person('cordelia', room.spots.doorway.slice(0, 3), room.spots.doorway[3]); CAST.cordelia = { p: cordelia };
  await talk([
    ['cordelia', 'So this is where the first-years who couldn’t find a proper compartment end up.', { shot: 'door' }],
    ['cordelia', 'Cordelia Thorne. My family has been Ember Ink for nine generations. By tomorrow night, I will be too.'],
    ['cordelia', 'And you must be the little one from the District Bee list. Eight years old. How <i>sweet</i>.'],
    ['wren', 'And you must be the girl who spelled <i>necessary</i> with two C’s at regionals.', { shot: 'wren' }],
    ['cordelia', '...That was a typo.', { shot: 'door' }],
  ]);
  cordelia.visible = false;
  await talk([['mibs', 'Ooooooh.', { shot: 'mibs' }]]);
  // ---- the Lanternfell Tunnel: the lamps go dim, and everyone has to help
  C.tunnel = 1; FX.whistle(); await tween(1.5, k => { C.lamps = 1 - k * 0.88; C.speed = 0.05 + k * 0.1; });
  await talk([
    ['bell', 'Lanternfell Tunnel, folks! It’s a long one, and the old girl needs a little help. Everybody, light your lamps! A good <b>Glow</b> should do it!', { shot: 'window' }],
    ['theo', 'I can’t. I’ll get a pair of lamps. Or a pear. Or a bear.', { shot: 'theo' }],
    ['ada', 'A Glow needs five words in a row, Wren. Five or more.', { shot: 'ada' }],
    ['wren', 'Then I’ll spell five.', { shot: 'wren' }],
  ]);
  wren.userData.A.sit = 0; wren.position.set(...room.spots.stand.slice(0, 3)); wren.rotation.y = room.spots.stand[3];
  await castSpell(5, 'Light the lamps', { onCast: (n, T, ok) => { if (ok) setTimeout(() => { tween(1.6, k => { C.lamps = 0.12 + k * (1.25 - 0.12); }); }, 500); }, weak: m => `A ${m}-word Spark flickers in the dark tunnel. A Glow needs <b>5</b> in a row!` });
  sit(wren, room.spots.wren);
  await talk([
    ['ada', 'A proper Glow. First try.', { shot: 'ada' }],
    ['theo', 'Can you teach me? Without the socks?', { shot: 'theo' }],
    ['wren', 'Without the socks. I promise.', { shot: 'wren', face: ['wren', { happy: 0.8 }] }],
  ]);
  C.tunnel = 0; await tween(1.2, k => { C.lamps = 1.25 - k * 0.25; C.speed = 0.15 - k * 0.1; });
  await talk([[null, 'When the train came out of the tunnel, the mountains opened like a book. And far below them, under a sky full of stars, lay Lake Inkwell.', { shot: 'window' }]]);
  S.extra.delete(crawl); S.extra.delete(read.tick); wren.userData.A.face = null; wren.userData.A.sit = 0;
  save(3);
}
function makeSocks() {
  const g = new THREE.Group(), tex = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d'); for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? '#f2e8d0' : '#c83a5a'; x.fillRect(0, k * 8, 32, 8); } return c; })());
  tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 1 });
  for (const s of [-1, 1]) { const sock = new THREE.Group(); sock.position.x = s * 0.06; g.add(sock); const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 4, 10), m); leg.position.y = 0.08; sock.add(leg); const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.08, 4, 10), m); foot.rotation.x = Math.PI / 2; foot.position.set(0, -0.02, 0.05); sock.add(foot); sock.rotation.z = s * 0.2; }
  return g;
}

// ================================================================ 4. Lake Inkwell, by lantern-boat
async function sceneLake() {
  music.cue('theme', { fade: 4 });
  let theo, mibs, ada, toad, whale; const room = R.lake, B = room.boat, L = room.L;
  const sit = (p, sp) => seatOn(p, sp[0], sp[2], 0.075, sp[3]);
  await card('Lake Inkwell', 'The last mile, by lantern-boat', async () => {
    enter('lake'); clearPeople(); S.quill.visible = true; E.scene.fog = new THREE.FogExp2(0x1a2038, 0.03); L.fog = 1; L.glide = 0.6;
    room.castle.position.z = -110; B.userData.lantern.userData.set(0.35);
    B.add(wren); sit(wren, room.spots.wren);
    ada = sit(await person('ada', room.spots.ada.slice(0, 3), Math.PI, true, B), room.spots.ada); CAST.ada = { p: ada };
    theo = sit(await person('theo', room.spots.theo.slice(0, 3), Math.PI, true, B), room.spots.theo); CAST.theo = { p: theo };
    mibs = sit(await person('mibs', room.spots.mibs.slice(0, 3), Math.PI, true, B), room.spots.mibs); CAST.mibs = { p: mibs };
    toad = makeToad(); toad.scale.setScalar(0.9); theo.userData.attach('head', toad, V3(0, 0.24, 0)); S.tickers.add(toad.tick); S.people.push(toad); CAST.reginald = { p: toad };
    whale = addThing(makePuddleWhale()); whale.position.set(5, -3, -4); whale.rotation.y = -0.6; whale.userData.S.spout = 0;
    shot('open', true);
  });
  await talk([
    [null, 'The Lantern Line ran right down to the edge of the water, and there it stopped. Nobody walks the last mile to Quillmoor. Everybody floats it.'],
    ['ada', 'The boats steer themselves. They follow the brightest lantern on the lake. That’s rule thirty-three.', { shot: 'faces' }],
    ['theo', 'Ours is... not very bright.'],
    ['mibs', 'Shh! Something’s in the water. Something BIG.'],
  ]);
  // the puddle-whale rises
  shot('whale', false, 1.2); FX.splash();
  await tween(2.4, k => { whale.position.y = -3 + k * 3.2; }); whale.userData.S.spout = 1; FX.splash(); await wait(1.4);
  await talk([
    ['mibs', 'A PUDDLE-WHALE! Look at it! It’s made of LAKE!', { shot: 'faces', do: () => { mibs.userData.A.talk = 1; } }],
    ['theo', 'Is it going to eat us?'],
    ['mibs', 'Puddle-whales only eat fog. And maybe socks.'],
    ['theo', 'I am suddenly very glad I left the socks on the train.'],
  ]);
  await tween(2.0, k => { whale.position.y = 0.2 - k * 3.4; }); whale.userData.S.spout = 0;
  // the fog thickens and the other lanterns disappear
  await tween(2.5, k => { E.scene.fog.density = 0.03 + k * 0.05; L.glide = 0.6 * (1 - k * 0.8); });
  await talk([
    ['ada', 'The fog is getting thicker. I can’t see the other lanterns anymore.', { shot: 'faces' }],
    ['ada', 'If we lose the lanterns, we lose the way. We’ll drift until morning.'],
    ['wren', 'Then we make ours the brightest lantern on the lake.', { shot: 'wren' }],
    ['ada', 'That would take a <b>Blaze</b>. Seven words in a row. Nobody does seven on their first night.', { shot: 'faces' }],
    ['wren', 'Watch me.', { shot: 'wren', face: ['wren', { happy: 0.5 }] }],
  ]);
  wren.userData.A.face = null; wren.userData.A.sit = 0; const st = room.spots.stand; wren.position.set(st[0], st[1], st[2]); wren.rotation.y = st[3];
  await castSpell(7, 'Blaze the lantern', {
    onCast: (n, T, ok) => {
      const ln = B.userData.lantern; if (!ok) { tween(1.2, k => ln.userData.set(0.35 + Math.sin(k * Math.PI) * 0.8)); return; }
      setTimeout(() => { tween(2.0, k => { ln.userData.set(0.35 + k * 2.0); }); setTimeout(() => tween(2.5, k => ln.userData.set(2.35 - k * 1.25)), 3200); tween(4.5, k => { E.scene.fog.density = 0.08 - k * 0.074; L.fog = 1 - k * 0.8; L.glide = 0.12 + k * 0.9; }); }, 500);
    },
    weak: m => m < 5 ? `The lantern flickers, but the fog swallows a ${m}-word Spark. A Blaze needs <b>7</b> in a row!` : `A ${m}-word Glow! Brighter, but not bright enough. A Blaze needs <b>7</b> in a row!`,
  });
  sit(wren, room.spots.wren);
  // ---- Quillmoor
  shot('castle', false, 0.5); await wait(3.5);
  await talk([
    [null, 'The fog rolled back like a curtain. And there it was.'],
    [null, 'Quillmoor Academy of the Spelled Arts. Hundreds of windows, every one of them lit, and every one of them waiting.'],
    ['ada', 'Two hundred and twelve towers.', { shot: 'faces' }],
    ['wren', 'Two hundred and thirteen. One is hiding behind the others.', { face: ['wren', { happy: 0.9 }] }],
    ['ada', '...I’ll allow it.'],
    ['mibs', 'Best. Night. EVER.'],
    ['theo', 'Sir Reginald agrees.'],
    ['reginald', 'Croak.', { do: () => FX.croak() }],
  ]);
  shot('wide', false, 0.35); await wait(3);
  wren.userData.A.face = null; save(4);
}

// ================================================================ end of the chapter
function endCard() {
  let n = 0; try { n = Object.keys(JSON.parse(localStorage.getItem('wren1-spelled') || '{}')).length; } catch (e) {}
  $('end').querySelector('div').innerHTML = `<div class="kick">END OF CHAPTER 1</div><h2>Next: The Inking</h2>
    <p>In the Hall of Echoes, under a ceiling of real stars, every first-year writes their name with the Founders’ Quill. You have spelled <b>${n}</b> bee words so far.</p>
    <div class="btns"><a class="btn" href="#ch2">Begin Chapter 2</a><button class="btn ghost" id="again">Play Chapter 1 again</button></div>`;
  $('end').classList.add('show');
  $('again').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };
}

// ---------------------------------------------------------------- start
enter('library'); place(wren, R.library.spots.wren); shot([[2.6, 1.7, 3.6], [-0.4, 1.6, -2.6]], true);
$('loading').remove();
let at = 0; try { at = (JSON.parse(localStorage.getItem(KEY) || '{}').scene) || 0; } catch (e) {}
const jump = new URLSearchParams(location.search).get('scene'); if (jump !== null) at = Math.max(0, Math.min(3, +jump)); // ?scene=0..3 for testing
music.cue(at === 0 || at >= 4 ? 'porch' : 'theme');
const RUN = [sceneLibrary, scenePlatform, sceneTrain, sceneLake];
const startBtn = $('start'); startBtn.disabled = false;
startBtn.textContent = at > 0 && at < 4 ? 'Continue Chapter 1' : 'Begin Chapter 1';
if (at > 0) $('restart').classList.remove('hide');
async function play(from) {
  $('title').classList.add('gone');
  for (let i = from; i < RUN.length; i++) await RUN[i]();
  endCard();
}
startBtn.onclick = () => play(at >= 4 ? 0 : at);
$('restart').onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} play(0); };
window.__C1 = { E, R, S, RUN, play };
