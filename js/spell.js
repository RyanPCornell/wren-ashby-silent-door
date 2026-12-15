// Spelling magic: the word chain, the power meter, and the spell effects.
// Spell 4 words in a row to cast; keep going up to 10 to power the spell up.
import * as THREE from 'three';
import * as TX from './tex.js';

export const TIERS = [
  { at: 4, name: 'Spark', spell: 'Spark of Light', col: '#ffd977' },
  { at: 5, name: 'Glow', spell: 'Glowing Circle', col: '#9fe0ff' },
  { at: 7, name: 'Blaze', spell: 'Pillar of Dawn', col: '#ffb46a' },
  { at: 9, name: 'Tempest', spell: 'Starstorm', col: '#c79bff' },
  { at: 10, name: 'Legendary', spell: 'Dawnburst', col: '#ffe08a' },
];
export function tierFor(n) { let t = null; TIERS.forEach(T => { if (n >= T.at) t = T; }); return t; }

// ------------------------------------------------------------------ sound (synthesized, no files)
let AC = null; function ac() { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, type = 'sine', vol = 0.12, slide) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime + t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05); }
function noise(t0, dur, vol, f0, f1) { const a = ac(), b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 1.2; fl.frequency.setValueAtTime(f0, a.currentTime + t0); fl.frequency.exponentialRampToValueAtTime(f1, a.currentTime + t0 + dur); const g = a.createGain(); g.gain.setValueAtTime(vol, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + dur); s.connect(fl).connect(g).connect(a.destination); s.start(a.currentTime + t0); }
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];
export const SFX = {
  step(n) { const f = SCALE[Math.min(n - 1, 9)]; tone(f, 0, 0.5, 'triangle', 0.1); tone(f * 2, 0.03, 0.4, 'sine', 0.04); if (n >= 4) tone(f * 1.5, 0.06, 0.6, 'sine', 0.05); },
  miss() { tone(220, 0, 0.25, 'square', 0.04, 160); tone(180, 0.12, 0.3, 'square', 0.03, 120); },
  fizzle() { noise(0, 0.6, 0.12, 2000, 300); tone(330, 0, 0.4, 'sawtooth', 0.03, 110); },
  cast(n) { noise(0, 0.5 + n * 0.12, 0.18 + n * 0.02, 300, 6000); const chord = n >= 10 ? [523, 659, 784, 1047, 1319] : n >= 7 ? [523, 659, 784, 1047] : [523, 659, 784];
    chord.forEach((f, i) => { tone(f, 0.08 + i * 0.07, 1.6 + n * 0.2, 'triangle', 0.07); tone(f / 2, 0.1, 2 + n * 0.1, 'sine', 0.05); }); if (n >= 9) tone(65, 0, 2.5, 'sine', 0.3, 40); },
};

// ------------------------------------------------------------------ speech
let voice = null;
function pickVoice() { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /en[-_]US/.test(v.lang) && /Samantha|Ava|Allison|Google US/.test(v.name)) || vs.find(v => /^en/.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export function say(text, rate = 0.85) { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = rate * ((window.__SET && window.__SET.voice) || 1); u.pitch = 1.05; speechSynthesis.speak(u); }

// ------------------------------------------------------------------ 3D effects
export function makeFX(E, hall, getHero) {
  const { scene } = E, live = [], tmp = new THREE.Vector3();
  const spark = TX.glowSprite('rgba(255,255,255,1)', 'rgba(255,220,160,0.55)');
  function addFX(obj, life, upd) { scene.add(obj); live.push({ obj, life, t: 0, upd }); }

  function burst(at, n, col, speed, size, grav = -2) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { p.set([at.x, at.y, at.z], i * 3); const d = new THREE.Vector3().randomDirection().multiplyScalar(speed * (0.3 + Math.random() * 0.7)); d.y = Math.abs(d.y) * 0.8 + speed * 0.2; v.push(d); }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ size: size * 70, sizeAttenuation: false, map: spark, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    addFX(new THREE.Points(g, m), 2.2, (o, t, dt) => { for (let i = 0; i < n; i++) { v[i].y += grav * dt; v[i].multiplyScalar(0.985); p[i * 3] += v[i].x * dt; p[i * 3 + 1] = Math.max(0.05, p[i * 3 + 1] + v[i].y * dt); p[i * 3 + 2] += v[i].z * dt; } g.attributes.position.needsUpdate = true; m.opacity = 1 - t / 2.2; });
  }
  function ring(at, words, col, size, life) {
    const m = new THREE.MeshBasicMaterial({ map: TX.runeRing(words, '#ffffff'), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); r.rotation.x = -Math.PI / 2; r.position.set(at.x, 0.04, at.z);
    addFX(r, life, (o, t) => { const k = Math.min(1, t / 0.6); const s = size * (0.2 + 0.8 * (1 - Math.pow(1 - k, 3))); o.scale.set(s, s, s); o.rotation.z = t * 0.6; m.opacity = Math.min(1, (life - t) / 0.8) * (0.8 + 0.2 * Math.sin(t * 9)); });
  }
  function pillar(at, col, h, r, life) {
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(col) }, uA: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vUv; uniform float uT, uA; uniform vec3 uC; void main(){ float s = 0.6+0.4*sin(vUv.x*40.+vUv.y*12.-uT*8.); float a = (1.-vUv.y)*s*uA*(0.6+0.4*sin(vUv.y*20.-uT*14.)); gl_FragColor = vec4(uC*a*0.6 + vec3(a*0.08), 1.); }' });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, h, 40, 1, true), mat); c.position.set(at.x, h / 2, at.z);
    addFX(c, life, (o, t) => { mat.uniforms.uT.value = t; const k = Math.min(1, t / 0.35); o.scale.set(0.2 + k * 0.8 + Math.sin(t * 20) * 0.03, k, 0.2 + k * 0.8); mat.uniforms.uA.value = Math.min(1, (life - t) / 0.7); });
  }
  function shock(at, col, maxR, life) {
    const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 64), m); r.rotation.x = -Math.PI / 2; r.position.set(at.x, 0.3, at.z);
    addFX(r, life, (o, t) => { const k = t / life; const s = 0.5 + maxR * (1 - Math.pow(1 - k, 2)); o.scale.set(s, s, 1 + k * 4); m.opacity = 1 - k; });
  }
  function letters(at, words, col, n, life) {
    const chars = words.join('').replace(/[^a-z]/gi, '').split(''); const g = new THREE.Group(); g.position.set(at.x, 0, at.z); const items = [];
    for (let i = 0; i < n; i++) { const ch = chars[i % chars.length]; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glyph(ch), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(sp); items.push({ sp, a: i / n * Math.PI * 2 * 3, r: 1.5 + (i % 5) * 0.5, y0: (i / n) * 2, sp0: 0.8 + Math.random() * 0.6 }); }
    addFX(g, life, (o, t) => { items.forEach(it => { const a = it.a + t * it.sp0 * 2.2, y = it.y0 + t * 2.4 * it.sp0; it.sp.position.set(Math.cos(a) * it.r * (1 + t * 0.15), y, Math.sin(a) * it.r * (1 + t * 0.15)); const s = 0.55 + Math.sin(t * 6 + it.a) * 0.1; it.sp.scale.set(s, s, s); it.sp.material.opacity = Math.min(1, t * 3) * Math.min(1, (life - t) / 1); }); });
  }
  function dome(at, col, R, life) {
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(col) }, uA: { value: 1 } },
      vertexShader: 'varying vec3 vN; varying vec2 vUv; void main(){ vUv=uv; vN = normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 vN; varying vec2 vUv; uniform float uT, uA; uniform vec3 uC; void main(){ vec2 g = abs(fract(vUv*vec2(36.,18.))-.5); float line = smoothstep(.46,.5,max(g.x,g.y)); float rim = pow(1.-abs(vN.z), 2.); float sweep = smoothstep(.0,.05, fract(vUv.y*2.-uT*.6)) * (1.-smoothstep(.05,.3,fract(vUv.y*2.-uT*.6))); float a = (line*.22 + sweep*.18)*uA*smoothstep(0.,.3,1.-vUv.y); gl_FragColor = vec4(uC*a, 1.); }' });
    const d = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat); d.position.set(at.x, 0, at.z);
    addFX(d, life, (o, t) => { mat.uniforms.uT.value = t; const k = Math.min(1, t / 1.2), s = R * (1 - Math.pow(1 - k, 3)); o.scale.set(s, s, s); o.rotation.y = t * 0.2; mat.uniforms.uA.value = Math.min(1, (life - t) / 1.5); });
  }
  function flash(at, col, power, life) {
    const l = new THREE.PointLight(col, 0, 40, 1.2); l.position.set(at.x, 3, at.z);
    addFX(l, life, (o, t) => { o.intensity = power * Math.max(0, 1 - t / life) * (t < 0.1 ? t / 0.1 : 1); });
  }
  function trail(col) { // sparkle along the wand while charging
    const h = getHero(); h.userData.wandTip.getWorldPosition(tmp); burst(tmp.clone(), 24, col, 1.2, 0.12, -0.5);
  }

  const state = { shake: 0, slow: 1, slowT: 0, bloomBoost: 0, aurora: 0 };
  function cast(n, words) {
    const T = tierFor(n), h = getHero(), at = h.position.clone(); h.userData.wandTip.getWorldPosition(tmp); const tip = tmp.clone();
    const col = new THREE.Color(T.col);
    h.userData.A.cast = 1.6 + n * 0.12;
    SFX.cast(n);
    burst(tip, 50 + n * 18, col, 3 + n * 0.5, 0.16);
    flash(at, col, 10 + n * 3, 1.4 + n * 0.1);
    hall.flare.col.copy(col).multiplyScalar(1.3); hall.flare.amt = 0.4 + n * 0.05;
    if (n >= 5) ring(at, words, col, 4 + (n - 4) * 1.6, 3 + n * 0.25);
    if (n >= 7) { pillar(at, col, 26, 0.8 + (n - 7) * 0.35, 3.2); shock(at, col, 14 + n, 1.6); state.shake = Math.max(state.shake, 0.35); hall.flare.rise = 1; }
    if (n >= 9) { letters(at, words, new THREE.Color('#ffffff').lerp(col, 0.5), 60, 5); state.shake = 0.8; state.aurora = Math.max(state.aurora, 0.6); E.banners.forEach(b => b.amp = 0.6); }
    if (n >= 10) { dome(at, new THREE.Color('#ffe9b0'), 13, 6.5); state.slow = 0.3; state.slowT = 1.4; state.aurora = 1.2; state.bloomBoost = 0.35; setTimeout(() => { shock(at, new THREE.Color('#ffffff'), 30, 2.2); burst(at.clone().setY(2), 260, new THREE.Color('#ffd98a'), 9, 0.16, -3); }, 700); }
    state.bloomBoost = Math.max(state.bloomBoost, 0.1 + n * 0.03);
    // the hall reacts
    hall.kids.forEach(k => { const d = Math.hypot(k.x - at.x, k.z - at.z); setTimeout(() => { k.hop = 0.08 + n * 0.012; k.look = Math.atan2(at.x - k.x, at.z - k.z) - (k.s > 0 ? -Math.PI / 2 : Math.PI / 2); setTimeout(() => { k.look = null; }, 4000); }, d * 60); });
    return T;
  }
  function fizzle() { const h = getHero(); h.userData.wandTip.getWorldPosition(tmp); SFX.fizzle(); burst(tmp.clone(), 40, new THREE.Color('#8a8a8a'), 1.2, 0.35, 0.6); }

  function update(dt) {
    for (let i = live.length - 1; i >= 0; i--) { const f = live[i]; f.t += dt; f.upd && f.upd(f.obj, f.t, dt); if (f.t >= f.life) { scene.remove(f.obj); f.obj.traverse && f.obj.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); }); live.splice(i, 1); } }
    state.shake = Math.max(0, state.shake - dt * 0.8); state.bloomBoost = Math.max(0, state.bloomBoost - dt * 0.4);
    state.aurora = Math.max(0.0, state.aurora - dt * 0.05); hall.sky.uAurora.value = state.aurora; hall.flare.rise = Math.max(0, hall.flare.rise - dt * 0.12);
    E.banners.forEach(b => b.amp = Math.max(b.amp0, b.amp - dt * 0.15));
    E.bloom.strength = 0.75 + state.bloomBoost;
    if (state.slowT > 0) { state.slowT -= dt; if (state.slowT <= 0) state.slow = 1; }
  }
  return { cast, fizzle, trail, update, state };
}

// Every spelling round after the Prologue, in story order, by its label. share() uses this to spread the 400 words over
// the whole book. If a round is added, renamed or removed in a chapter, change it here too.
export const ROUNDS = [
  'Light the door lantern', 'Light the lamps', 'Blaze the lantern',                                   // Chapter 1
  'Stars for the ceiling', 'Wake the ink', 'Call the dessert',                                        // 2
  'Float the tea set', 'Grow the whisperbloom', 'Steady the quill!', 'Call the inkpups back', 'Find the spectacles', 'Shoo the snickerwings',   // 3
  'Send up the lanterns', 'Shield!', 'Strike the binding book', 'Unbind the golem!',                  // 4
  'Light the Starlight hoops', 'Shoot for the hoop!', 'Break the hex!', 'Win the match!',             // 5
  'Hold the staircase!', 'Light up what Margin found',                                                // 6
  'Light the way!', 'Wake the snickerwings', 'Break the cage of crossed-out letters!',                // 7
  'Open the Silent Door!', 'Wake the stone tortoises', 'Keep the Light!',                             // 8
  'Light the last feast!', 'Fold the letter-birds',                                                   // the Ending
];

// ------------------------------------------------------------------ the HTML spelling panel + meter
export function makeSpellUI(WORDS, fx, onCast) {
  const $ = id => document.getElementById(id);
  const pool = [...WORDS.one.map(w => [w, 1]), ...WORDS.two.map(w => [w, 2]), ...WORDS.three.map(w => [w, 3])];
  let word = null, typed = '', chain = 0, spelled = [], busy = false;
  // Practice mode (the Prologue): no casting yet. Every correct word counts toward a goal, and a miss never resets it.
  let PR = null;   // { n, goal, steps, label, onCorrect(step, word), onDone() }: `steps` story moments spread over `goal` words
  // Challenge mode (the chapters): cast a spell of at least `need` words. Weaker casts still go off, then she tries again.
  // A warm-up comes first: `warm` words that don't have to be in a row (w = how many so far).
  let CH = null;   // { need, warm, w, label, res, onWeak(n), onCast(n) }
  // Ask mode: spell one exact answer (a ticket, a password). Not a bee word, so it isn't spoken or recorded.
  let AS = null;   // { target, label, hint, res, tries }
  // ---- Word Tracker: every word spelled correctly is saved on this device (key wren1-spelled)
  const KEY = 'wren1-spelled'; let book = {}; try { book = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { book = {}; }
  function record(w) { const r = book[w] || { n: 0, first: new Date().toISOString().slice(0, 10) }; r.n++; book[w] = r; try { localStorage.setItem(KEY, JSON.stringify(book)); } catch (e) {} drawTracker(); }
  function drawTracker() {
    $('trackN').textContent = `${got()} / ${pool.length}`;
    $('trackList').innerHTML = [['One Bee', 1], ['Two Bee', 2], ['Three Bee', 3]].map(([nm, lv]) => { const ws = pool.filter(p => p[1] === lv).map(p => p[0]), n = ws.filter(w => book[w]).length;
      return `<h3>${nm} <span>${n} / ${ws.length}</span></h3><div class="words">${ws.map(w => book[w] ? `<span class="w got">${w}</span>` : `<span class="w">${'\u2022'.repeat(Math.min(w.length, 10))}</span>`).join('')}</div>`; }).join('');
  }
  const notch = $('vial').querySelectorAll('.notch');
  // Always a mix of One, Two and Three Bee words. No word comes back until all 400 have been spelled; after that, the
  // ones spelled least often come first. (A missed word hasn't been spelled, so it returns, just not straight away.)
  const got = () => pool.filter(p => book[p[0]]).length;
  function pick() {
    const times = p => (book[p[0]] ? book[p[0]].n : 0), low = Math.min(...pool.map(times)); let opts = pool.filter(p => times(p) === low);
    if (opts.length > 1) opts = opts.filter(p => p[0] !== word);
    word = opts[Math.floor(Math.random() * opts.length)][0]; typed = ''; peekStart(); say(word);
  }
  // How many words a story round asks for: an even share of the words still left, over the rounds still to come, so a
  // reader who finishes the book has spelled all 400. Never fewer than the story needs; capped for readers who skip ahead.
  function share(label, need) {
    const i = ROUNDS.indexOf(label); if (i < 0) return need;   // the Prologue is always ten words; the Hall is free play
    const left = ROUNDS.length - i; return Math.max(need, Math.min(left === 1 ? 30 : 18, Math.ceil((pool.length - got()) / left)));
  }
  // Peek: show the whole word for a few seconds so it can be studied, then hide it and spell it from memory.
  // Typing a letter ends the peek early.
  let peeking = false, peekT = 0;
  function peekStart() {
    const ms = Math.round(Math.min(4.5, 2.2 + letterCount() * 0.15) * 1000 * ((window.__SET && window.__SET.peek) || 1)); peeking = true; clearTimeout(peekT);
    $('slots').classList.add('peek'); $('reveal').innerHTML = `<span class="peekMsg">Remember it!</span><span class="peekBar"><i style="animation-duration:${ms}ms"></i></span>`; draw();
    peekT = setTimeout(peekEnd, ms);
  }
  function peekEnd() { if (!peeking) return; peeking = false; clearTimeout(peekT); $('slots').classList.remove('peek'); if ($('reveal').querySelector('.peekBar')) $('reveal').textContent = ''; if (word) draw(); }
  // a letter is anything whose plain form is a to z: the c in limaçon is typed as c, the e in château as e
  const base = ch => ch.normalize('NFD')[0], isLetter = ch => /[a-z]/i.test(base(ch)), letters = w => [...w].filter(isLetter).map(base).join('');
  function draw() {
    const shown = word.replace(/[^a-z]/gi, ' ');
    let j = 0; $('slots').innerHTML = [...word].map(ch => { if (!isLetter(ch)) return `<span class="gap">${ch === ' ' ? ' ' : ch}</span>`; const i = j++; return `<span class="slot ${i < typed.length ? 'on' : ''}">${peeking ? ch : (typed[i] || '')}</span>`; }).join('');
    if (PR) { $('goal').innerHTML = `${PR.label}<small>${PR.n} / ${PR.goal} words</small>`; return; }
    if (AS) { $('goal').textContent = AS.label; return; }
    if (warming()) {
      const more = CH.warm - CH.w; $('goal').innerHTML = `Warm up your magic<small>${CH.w} / ${CH.warm} words · a miss won’t hurt</small>`;
      $('chainN').textContent = CH.w; $('tierName').textContent = more ? `${more} more, then cast` : 'Ready to cast!'; $('castBtn').classList.remove('ready'); $('castBtn').disabled = true;
      $('fill').style.height = CH.w / CH.warm * 100 + '%'; $('fill').style.background = 'linear-gradient(to top,#4a6ab8,#a8d0ff)'; notch.forEach(n => n.classList.remove('lit')); document.querySelectorAll('.tierTag').forEach(t => t.classList.remove('lit')); return;
    }
    if (CH) $('goal').innerHTML = `${CH.label.replace(/[!.:]+$/, '')}<small>${tierFor(CH.need).name} · ${CH.need}+ words</small>`;
    $('chainN').textContent = chain; $('castBtn').classList.toggle('ready', chain >= 4); $('castBtn').disabled = chain < 4 || busy;
    const T = tierFor(chain); const need = CH ? CH.need : 4; $('tierName').textContent = (T && chain >= need) ? T.name : chain ? `${need - chain} more to cast` : `Spell ${need} words to cast`;
    $('fill').style.height = (chain * 10) + '%'; $('fill').style.background = T ? `linear-gradient(to top, ${T.col}, #fff)` : 'linear-gradient(to top,#6a5acd,#b8a8ff)';
    notch.forEach((n, i) => n.classList.toggle('lit', i < chain));
    document.querySelectorAll('.tierTag').forEach(t => t.classList.toggle('lit', chain >= +t.dataset.at));
  }
  function warming() { return !!CH && CH.w < CH.warm; }
  function letterCount() { return letters(word).length; }
  function key(k) {
    if (busy || !word) return;
    if (peeking) { peekEnd(); if (k === 'back' || k === 'enter') return; }
    if (k === 'back') { typed = typed.slice(0, -1); draw(); return; }
    if (k === 'enter') { if (typed.length) submit(); return; }
    // skip over spaces/hyphens in the target automatically
    let target = letters(word);
    if (typed.length >= target.length) return; typed += k; draw();
  }
  function submit() {
    const target = letters(word).toLowerCase();
    if (AS) {
      if (typed.toLowerCase() === target) { SFX.step(6); $('slots').classList.add('good'); busy = true; setTimeout(() => { $('slots').classList.remove('good'); busy = false; const r = AS.res; AS = null; word = null; $('panel').classList.add('closed'); r(); }, 750); }
      else { SFX.miss(); AS.tries++; busy = true; $('reveal').innerHTML = AS.hint(AS.tries); $('slots').classList.add('bad'); setTimeout(() => { $('slots').classList.remove('bad'); typed = ''; busy = false; draw(); }, 1400); }
      return;
    }
    if (PR && typed.toLowerCase() === target) {
      const was = Math.floor(PR.n * PR.steps / PR.goal); PR.n++; spelled.push(word); record(word); SFX.step((PR.n - 1) % 10 + 1);
      const step = Math.floor(PR.n * PR.steps / PR.goal); if (step > was && PR.onCorrect) PR.onCorrect(step, word);
      $('slots').classList.add('good'); busy = true; draw();
      setTimeout(() => { $('slots').classList.remove('good'); busy = false; if (PR.n >= PR.goal) { const done = PR.onDone; PR = null; word = null; $('panel').classList.add('closed'); done && done(); } else pick(); }, 650);
      return;
    }
    if (PR) {
      SFX.miss(); busy = true; $('reveal').innerHTML = `It's spelled <b>${word}</b>`; $('slots').classList.add('bad'); PR.onMiss && PR.onMiss(word);
      setTimeout(() => { $('slots').classList.remove('bad'); $('reveal').textContent = ''; busy = false; pick(); }, 2100);
      return;
    }
    if (warming()) {
      const ok = typed.toLowerCase() === target; busy = true;
      if (ok) { CH.w++; spelled.push(word); record(word); SFX.step(Math.min(CH.w, 10)); fx.trail('#b8a8ff'); } else { SFX.miss(); $('reveal').innerHTML = `It's spelled <b>${word}</b>`; }
      $('slots').classList.add(ok ? 'good' : 'bad');
      const ready = ok && CH.w >= CH.warm; if (ready) { $('chainN').textContent = CH.w; $('goal').innerHTML = `Now cast!<small>${CH.need} words in a row</small>`; $('tierName').textContent = 'Ready to cast!'; $('fill').style.height = '100%'; $('reveal').innerHTML = `Your magic is warm. Now spell <b>${CH.need}</b> in a row!`; } else draw();
      setTimeout(() => { $('slots').classList.remove('good', 'bad'); $('reveal').textContent = ''; busy = false; pick(); }, ready ? 2000 : ok ? 650 : 2100);
      return;
    }
    if (typed.toLowerCase() === target) {
      chain++; spelled.push(word); record(word); SFX.step(chain); fx.trail(chain >= 4 ? tierFor(chain).col : '#b8a8ff');
      CH && CH.onCorrect && CH.onCorrect(chain, word);
      $('slots').classList.add('good'); busy = true;
      setTimeout(() => { $('slots').classList.remove('good'); busy = false; if (chain >= 10) doCast(); else pick(); }, 650);
    } else {
      SFX.miss(); busy = true; $('reveal').innerHTML = `It's spelled <b>${word}</b>`; $('slots').classList.add('bad');
      setTimeout(() => { $('slots').classList.remove('bad'); $('reveal').textContent = ''; busy = false; if (chain >= 4) doCast(); else { if (chain > 0) fx.fizzle(); chain = 0; draw(); pick(); } }, 1900);
    }
    draw();
  }
  function doCast() {
    const n = chain, used = spelled.slice(-n); const T = fx.cast(n, used); onCast && onCast(n, T, used);
    chain = 0; $('panel').classList.add('away'); busy = true; draw();
    const ban = $('banner'); ban.innerHTML = `<small>${T.name} · ${n} words</small>${T.spell}`; ban.style.setProperty('--c', T.col); ban.className = 'show t' + Math.min(n, 10);
    setTimeout(() => { ban.className = ''; }, 2600 + n * 120);
    if (CH) { const c = CH, ok = n >= c.need; c.onCast && c.onCast(n, T, ok);
      if (ok) { CH = null; setTimeout(() => { busy = false; word = null; $('panel').classList.add('closed'); $('panel').classList.remove('away'); c.res(n); }, 2600 + n * 150); return; }
      setTimeout(() => { c.onWeak && c.onWeak(n); }, 1800); }
    setTimeout(() => { busy = false; $('panel').classList.remove('away'); pick(); }, 3400 + n * 200);
  }
  // keyboard
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  $('kb').innerHTML = rows.map((r, i) => `<div class="row">${i === 2 ? '<button class="k wide" data-k="enter">Check</button>' : ''}${[...r].map(c => `<button class="k" data-k="${c}">${c}</button>`).join('')}${i === 2 ? '<button class="k wide" data-k="back">⌫</button>' : ''}</div>`).join('');
  $('kb').addEventListener('pointerdown', e => { const b = e.target.closest('.k'); if (!b) return; e.preventDefault(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 120); key(b.dataset.k); });
  addEventListener('keydown', e => { if ($('panel').classList.contains('closed')) return; if (/^[a-z]$/i.test(e.key)) key(e.key.toLowerCase()); else if (e.key === 'Backspace') key('back'); else if (e.key === 'Enter') key('enter'); });
  $('hear').onclick = () => !AS && say(word); $('slow').onclick = () => !AS && say(word, 0.5);
  $('castBtn').onclick = () => { if (chain >= 4 && !busy && !warming()) doCast(); };
  $('trackBtn').onclick = () => { drawTracker(); $('tracker').classList.add('show'); };
  $('trackClose').onclick = () => $('tracker').classList.remove('show');
  drawTracker();
  // practice(goal, label) resolves once `goal` words have been spelled correctly
  function challenge(need, label, hooks = {}) { return new Promise(res => { CH = Object.assign({ need, label }, hooks, { res, w: 0, warm: share(label, need) - need }); chain = 0; word = null; $('panel').classList.remove('closed', 'away'); pick(); }); }
  function ask(target, label, hint) { return new Promise(res => { AS = { target, label, hint: hint || (() => 'Not quite. Try again!'), res, tries: 0 }; word = target; typed = ''; $('reveal').textContent = ''; $('panel').classList.remove('closed', 'away'); draw(); }); }
  function practice(goal, label, hooks = {}) { return new Promise(res => { PR = Object.assign({ n: 0, goal: share(label, goal), steps: goal, label }, hooks, { onDone: res }); word = null; $('panel').classList.remove('closed', 'away'); pick(); }); }
  return { practice, challenge, ask, open() { $('trackBtn').classList.add('hide'); $('panel').classList.remove('closed'); if (!word) pick(); else say(word); draw(); }, close() { $('panel').classList.add('closed'); $('trackBtn').classList.remove('hide'); }, get chain() { return chain; }, _state: () => ({ word, typed, chain, busy, warm: CH && CH.warm - CH.w, n: PR && PR.n, goal: PR && PR.goal }) , _key: key };
}
