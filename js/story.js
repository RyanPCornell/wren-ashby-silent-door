// Shared machinery for the story chapters (Chapter 1 onward): cut-scene camera, dialogue with a typewriter,
// the per-scene cast, tweens and walking, scene cards, and spelling challenges with real spell effects.
// The Prologue has its own older copy of most of this (prologue.js); new chapters should use this file.
import * as THREE from 'three';
import { moodOf } from './seat.js?v=14';
import { meet } from './cast.js?v=17';
import { makeVRMPerson } from './vrm.js?v=22';
import { makeFX, makeSpellUI } from './spell.js?v=12';
import { makeQuill } from './hall.js';
import { WORDS } from './block.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const wait = s => new Promise(r => setTimeout(r, s * 1000));
export const SIT_KID = 0.145, SIT_ADULT = 0.185;
const $ = id => document.getElementById(id);

// makeStory(E, rooms, names) -> helpers. names: { id: ['Shown name', '#color'] }
export async function makeStory(E, rooms, names, opts = {}) {
  if (!opts.stage) E.banners = [];
  Object.values(rooms).forEach(r => { r.g.visible = false; E.scene.add(r.g); });
  const wren = await makeVRMPerson('assets/vrm/wren.vrm?v=2', { smile: 0.3 }); E.scene.add(wren);
  if (wren.userData.vrm.lookAt) wren.userData.vrm.lookAt.target = E.camera;
  // Grandma Rosalind's quill: lives in Wren's LEFT hand (the casting clip raises that hand). Hidden until she is given it.
  const quill = makeQuill(0.13); quill.quaternion.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); quill.position.set(0.07, -0.01, 0.025); quill.visible = false;
  wren.userData.vrm.humanoid.getNormalizedBoneNode('leftHand').add(quill); const tip = new THREE.Object3D(); tip.position.set(0, -0.15, 0); quill.add(tip); wren.userData.wandTip = tip; wren.userData.wand = quill;

  // spell effects need a few "hall" hooks; outside the Hall they are harmless stand-ins
  const stage = opts.stage || { flare: { col: new THREE.Color(), amt: 0, rise: 0 }, sky: { uAurora: { value: 0 } }, kids: [] };   // the Hall passes itself, so spells light its candles and sky
  const fx = makeFX(E, stage, () => wren);
  let castHook = null; const ui = makeSpellUI(WORDS, fx, (n, T, used) => castHook && castHook(n, T, used));

  // ---------------------------------------------------------------- per-frame lists
  const tickers = new Set(), tweens = new Set();
  function tween(dur, f) { return new Promise(res => { let t = 0; const fn = dt => { t += dt; const k = Math.min(1, t / dur); f(k * k * (3 - 2 * k), k); if (k >= 1) { tweens.delete(fn); res(); } }; tweens.add(fn); }); }
  function walkTo(p, x, z, speed = 1.0) {
    return new Promise(res => { const fn = dt => { const d = V3(x - p.position.x, 0, z - p.position.z), L = d.length();
      const A = p.userData.A || {}; if (L < 0.05) { A.speed = 0; tweens.delete(fn); res(); return; }
      d.normalize(); p.position.addScaledVector(d, Math.min(L, speed * dt)); const want = Math.atan2(d.x, d.z); let dy = want - p.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.rotation.y += dy * Math.min(1, dt * 8); A.speed = speed > 1.8 ? 3 : 0.8; };
      tweens.add(fn); });
  }
  function turnTo(p, ry, dur = 0.6) { const a = p.rotation.y; let d = ry - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return tween(dur, k => p.rotation.y = a + d * k); }

  // ---------------------------------------------------------------- camera: cut or glide between shots, drag to look around a little
  const cam = { follow: null, followOff: V3(0, 0, 0), pos: V3(0, 1.5, 4), look: V3(0, 1, 0), wantPos: V3(0, 1.5, 4), wantLook: V3(0, 1, 0), rate: 1.6, yaw: 0, pitch: 0, off: 0 };
  let room = null;
  function shot(s, cut = false, rate = 1.6) { cam.follow = null; const [p, l] = typeof s === 'string' ? room.shots[s] : s; cam.wantPos.set(...p); cam.wantLook.set(...l); cam.rate = rate; cam.yaw = cam.pitch = 0; if (cut) { cam.pos.copy(cam.wantPos); cam.look.copy(cam.wantLook); } }
  function camUpdate(dt) {
    if (cam.follow) { const f = new THREE.Vector3(); cam.follow.getWorldPosition(f); cam.wantLook.copy(f); cam.wantPos.copy(f).add(cam.followOff); const B = cam.bounds; if (B) { cam.wantPos.x = Math.min(B.maxX, Math.max(B.minX, cam.wantPos.x)); cam.wantPos.z = Math.min(B.maxZ, Math.max(B.minZ, cam.wantPos.z)); } }
    const k = 1 - Math.exp(-dt * cam.rate * 2); cam.pos.lerp(cam.wantPos, k); cam.look.lerp(cam.wantLook, k);
    const off = cam.pos.clone().sub(cam.look).applyAxisAngle(V3(0, 1, 0), cam.yaw); off.y += cam.pitch * off.length() * 0.5;
    const sh = fx.state.shake; E.camera.position.copy(cam.look).add(off); E.camera.lookAt(cam.look.x + (Math.random() - 0.5) * sh * 0.1, cam.look.y + (Math.random() - 0.5) * sh * 0.1, cam.look.z);
    const pc = $('panel').classList, up = !pc.contains('closed') && !pc.contains('away') ? 1 : 0; cam.off += (up - cam.off) * Math.min(1, dt * 4);
    if (cam.off > 0.001) E.camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.22 * cam.off, innerWidth, innerHeight); else E.camera.clearViewOffset();
  }
  const canvas = E.renderer.domElement; let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false }; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 8) down.moved = true; if (down.moved) { cam.yaw = Math.max(-0.7, Math.min(0.7, down.yaw - dx * 0.004)); cam.pitch = Math.max(-0.35, Math.min(0.5, down.pitch + dy * 0.003)); } });
  addEventListener('pointerup', e => { if (down && !down.moved && e.target === canvas) advance(); down = null; });

  // ---------------------------------------------------------------- the cast of the current scene
  const CAST = { wren: { p: wren } }, people = [];
  async function person(id, at, ry = 0, sit = false, parent = null, o = {}) {
    const p = await meet(id, o); p.position.set(...at);
    if (p.userData.vrm.lookAt) p.userData.vrm.lookAt.target = E.camera; p.rotation.y = ry; p.userData.A.sit = sit ? 1 : 0;
    p.setTime(sit ? 'Sitting_Idle_Loop' : 'Idle_Loop', Math.random() * 3);
    (parent || room.g).add(p); people.push(p); return p;
  }
  function addThing(obj, parent, name) { (parent || room.g).add(obj); people.push(obj); if (obj.tick) tickers.add(obj.tick); if (name) CAST[name] = { p: obj }; return obj; }
  function clearPeople() {
    people.forEach(p => { p.parent && p.parent.remove(p); if (p.tick) tickers.delete(p.tick); p.dispose?.(); }); people.length = 0;
    Object.keys(CAST).forEach(k => { if (k !== 'wren') delete CAST[k]; });
  }

  // ---------------------------------------------------------------- dialogue
  let talkDone = null, typing = null;
  function advance() { if (typing) { typing.finish(); return; } if (talkDone) { const f = talkDone; talkDone = null; f(); } }
  $('talk').addEventListener('pointerup', e => { e.stopPropagation(); advance(); });
  addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && $('panel').classList.contains('closed')) { e.preventDefault(); advance(); } });
  function sayLine(who, text) {
    return new Promise(res => {
      const [nm, col] = who ? (names[who] || [who, '#fff']) : ['', ''];
      $('talk').classList.remove('hide'); document.body.classList.add('talking');
      $('who').textContent = nm; $('who').style.color = col; $('talk').classList.toggle('narr', !who);
      const sp = who && CAST[who] && CAST[who].p && CAST[who].p.userData.A ? CAST[who].p : null; if (sp) { sp.userData.A.talk = 1; sp.userData.A.speak = Math.min(4, text.length * 0.045); sp.userData.A.mood = moodOf(text); }
      const parts = text.match(/<[^>]+>|[^<]/g) || []; let i = 0, acc = 0; const out = $('line');
      const draw = () => { out.innerHTML = parts.slice(0, i).join(''); };
      typing = { finish() { i = parts.length; draw(); typing = null; tweens.delete(fn); } };
      const fn = dt => { acc += dt * 55; while (acc > 1 && i < parts.length) { i++; acc--; } draw(); if (i >= parts.length) { typing = null; tweens.delete(fn); } };
      tweens.add(fn); out.innerHTML = '';
      talkDone = () => { if (sp) { sp.userData.A.talk = 0; sp.userData.A.mood = null; } res(); };
    });
  }
  // talk([[who, text, { shot, cut, face: [who, {...}], do() }], ...])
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
  const hooks = { enter: [] };
  function enter(name) { Object.values(rooms).forEach(r => r.g.visible = false); room = rooms[name]; room.g.visible = true; hooks.enter.forEach(f => f(name)); }
  function place(p, [x, y, z, ry = 0], sit = false, sitOff = SIT_KID) { p.position.set(x, sit ? y - sitOff : y, z); p.rotation.y = ry; p.userData.A.sit = sit ? 1 : 0; }

  // ---------------------------------------------------------------- spelling challenges
  // castSpell(need, label, { onCast(n, T, ok), weak(n) }) -> resolves with the number of words once a strong enough spell goes off
  async function castSpell(need, label, o = {}) {
    document.body.classList.add('spelling'); if (o.shot !== false) shot(o.shot || 'spell');
    castHook = (n, T) => { o.onCast && o.onCast(n, T, n >= need); };
    const n = await ui.challenge(need, label, { onCorrect: o.onCorrect, onWeak: m => { $('reveal').innerHTML = o.weak ? o.weak(m) : `A ${m}-word spell is not quite enough. Try for <b>${need}</b> in a row!`; setTimeout(() => { if ($('reveal').textContent && !$('reveal').querySelector('.peekBar')) $('reveal').textContent = ''; }, 3500); } });
    castHook = null; document.body.classList.remove('spelling'); return n;
  }
  async function practice(goal, label, hooks = {}, shotName = 'spell') { document.body.classList.add('spelling'); if (shotName) shot(shotName); await ui.practice(goal, label, hooks); document.body.classList.remove('spelling'); }
  async function ask(target, label, hint, shotName) { document.body.classList.add('spelling', 'asking'); if (shotName) shot(shotName); await ui.ask(target, label, hint); document.body.classList.remove('spelling', 'asking'); }

  // ---------------------------------------------------------------- main loop
  const extra = new Set();
  E.onUpdate((dt0, t) => {
    const dt = dt0 * fx.state.slow;
    tweens.forEach(f => f(dt0)); tickers.forEach(f => f(dt, t));
    if (room && room.tick) room.tick(dt, t);
    wren.tick(dt, t); people.forEach(p => p.tick && !tickers.has(p.tick) && p.tick(dt, t));
    fx.update(dt); extra.forEach(f => f(dt, t)); camUpdate(dt0);
    $('perf').textContent = E.Q.fps ? `${E.Q.fps} fps · ${E.Q.pr}x` : '';
  });
  E.scene.add(E.camera);

  // turn someone's head toward a point or another person (no body turn); lookAt(p, null) looks ahead again
  function lookAt(p, t) { if (!p || !p.userData.A) return; if (!t) { p.userData.A.look = 0; return; }
    const w = t.isObject3D ? t.getWorldPosition(new THREE.Vector3()) : t, me = p.getWorldPosition(new THREE.Vector3()), r = new THREE.Quaternion(); p.getWorldQuaternion(r);
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(r); let a = Math.atan2(w.x - me.x, w.z - me.z) - Math.atan2(fwd.x, fwd.z); a = Math.atan2(Math.sin(a), Math.cos(a));
    p.userData.A.look = Math.max(-1.6, Math.min(1.6, a / 0.9)); }
  return { E, wren, quill, fx, ui, CAST, people, tickers, tweens, cam, hooks, extra, lookAt,
    tween, walkTo, turnTo, shot, person, addThing, clearPeople, talk, card, enter, place, castSpell, practice, ask,
    get room() { return room; } };
}
