// The Home / Chapters / Settings buttons, on every page (main.js loads this before the page itself).
//   Home      back to the cover (asks first in the middle of a scene; progress is saved scene by scene)
//   Chapters  every part of the book, with a tick when it has been finished
//   Settings  music, sound effects, word voice, peek time, word level, text size, start this part over, reset everything
// Settings live in localStorage: wren1-music, wren1-musicvol, wren1-sfx, wren1-voice, wren1-peek, wren1-level, wren1-text.
// Other modules read them through window.__SET, so this file has no imports.
const PARTS = [   // hash, label, title, save key, number of scenes
  ['#prologue', 'Prologue', 'The Ten-Word Trouble', 'wren1-progress', 4],
  ['#ch1', 'Chapter 1', 'The Lantern Line', 'wren1-ch1', 4], ['#ch2', 'Chapter 2', 'The Inking', 'wren1-ch2', 3],
  ['#ch3', 'Chapter 3', 'First Classes', 'wren1-ch3', 5], ['#ch4', 'Chapter 4', 'The Night of Lanterns', 'wren1-ch4', 5],
  ['#ch5', 'Chapter 5', 'Quillball', 'wren1-ch5', 3], ['#ch6', 'Chapter 6', 'Missing Words', 'wren1-ch6', 3],
  ['#ch7', 'Chapter 7', 'The Midnight Forest', 'wren1-ch7', 3], ['#ch8', 'Chapter 8', 'Beneath the Silent Door', 'wren1-ch8', 4],
  ['#ending', 'The Ending', 'The Inks Cup', 'wren1-end', 2], ['#home', 'The Ending', 'The Lantern Line Home', 'wren1-home', 3],
  ['#hall', 'Explore', 'The Hall of Echoes', null, 0],
];
const COVER = ['', 'Cover', 'Wren Ashby and the Silent Door', null, 0];   // the front page is not a part, so it isn't in the Chapters list
const $ = id => document.getElementById(id);
const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const here = PARTS.find(p => p[0] === location.hash) || COVER;
const sceneOf = p => { if (!p[3]) return 0; try { return JSON.parse(get(p[3], '{}')).scene || 0; } catch (e) { return 0; } };

// ---------------------------------------------------------------- settings other modules read
const SET = window.__SET = {
  sfx: +get('wren1-sfx', 1),          // 0, 0.4 or 1
  voice: +get('wren1-voice', 1),      // multiplies the speaking rate
  peek: +get('wren1-peek', 1),        // multiplies how long a new word stays visible
};
// Every sound effect ends at some AudioContext's destination. Slip one volume control in front of it, in one place,
// instead of in a dozen chapter files. (The music bus marks itself with .isMusic and is left alone.)
const buses = [], plain = AudioNode.prototype.connect;
AudioNode.prototype.connect = function (to, ...rest) {
  if (to instanceof AudioDestinationNode && !this.isMusic && !this.isSfxBus) {
    let b = to.sfxBus;
    if (!b) { b = to.sfxBus = to.context.createGain(); b.isSfxBus = true; b.gain.value = SET.sfx; plain.call(b, to); buses.push(b); }
    return plain.call(this, b, ...rest);
  }
  return plain.call(this, to, ...rest);
};

// ---------------------------------------------------------------- look
const css = document.createElement('style');
css.textContent = `
  #menuBar { position: fixed; right: max(14px, env(safe-area-inset-right)); top: max(12px, env(safe-area-inset-top)); z-index: 28; display: flex; gap: 8px; }
  #menuBar button { display: flex; align-items: center; gap: 8px; min-width: 46px; min-height: 46px; justify-content: center; padding: 8px 14px; font-size: 14px; background: rgba(20,14,36,.8); }
  #menuBar svg { width: 21px; height: 21px; flex: none; }
  body.talking #menuBar button, body.spelling #menuBar button { padding: 8px; } body.talking #menuBar span, body.spelling #menuBar span { display: none; }
  @media (max-width: 760px) { #menuBar button { padding: 8px; } #menuBar span { display: none; } }
  #menuSheet { position: fixed; inset: 0; z-index: 60; display: none; place-items: center; background: rgba(5,4,10,.72); touch-action: none; }
  #menuSheet.show { display: grid; }
  #menuSheet .sheet { width: min(640px, 94vw); max-height: 88vh; overflow-y: auto; -webkit-overflow-scrolling: touch; touch-action: pan-y; background: linear-gradient(#241a3c, #140e24); border: 1.5px solid rgba(232,196,106,.6); border-radius: 20px; padding: 18px 24px 22px; box-shadow: 0 10px 60px #000; }
  #menuSheet .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
  #menuSheet h2 { font: 700 26px 'Cinzel', serif; margin: 0; color: var(--gold); } #menuSheet p { font-size: 19px; line-height: 1.4; margin: 6px 0 18px; color: #d8cfe8; }
  #menuSheet .x { width: 46px; min-height: 46px; padding: 0; font-size: 19px; }
  #menuSheet .set { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 10px 0; border-top: 1px solid rgba(232,196,106,.18); }
  #menuSheet .set > b { font: 600 18px 'EB Garamond', serif; } #menuSheet .set small { display: block; font: 400 15px 'EB Garamond', serif; color: #b9aecb; }
  #menuSheet .seg { display: flex; gap: 6px; flex: none; } #menuSheet .seg .pill { padding: 8px 14px; font-size: 14px; }
  #menuSheet .part { display: flex; width: 100%; align-items: center; gap: 14px; text-align: left; margin: 0 0 7px; border-radius: 14px; }
  #menuSheet .part i { font: italic 19px 'EB Garamond', serif; flex: 1; } #menuSheet .part span { width: 104px; flex: none; color: var(--gold); font-size: 14px; }
  #menuSheet .part em { font: 600 14px 'EB Garamond', serif; color: #a8e8b8; }
  #menuSheet .warn { border-color: #e88a7a; color: #ffc4b8; }
  #menuSheet .row { display: flex; gap: 12px; flex-wrap: wrap; justify-content: flex-end; }
  @media (max-width: 560px) { #menuSheet .set { flex-wrap: wrap; } }
  body.bigtext #talk #line { font-size: 29px; } body.bigtext #bubble { font-size: 23px; max-width: 380px; }`;
document.head.appendChild(css);
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const bar = document.createElement('div'); bar.id = 'menuBar';
bar.innerHTML = `<button class="pill" id="mHome" aria-label="Home">${icon('<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6"/>')}<span>Home</span></button>
  <button class="pill" id="mChap" aria-label="Chapters">${icon('<path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>')}<span>Chapters</span></button>
  <button class="pill" id="mSet" aria-label="Settings">${icon('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>')}<span>Settings</span></button>`;
const sheet = document.createElement('div'); sheet.id = 'menuSheet'; sheet.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"></div>';
document.body.append(bar, sheet);
const box = sheet.firstChild;
const open = html => { box.innerHTML = html; box.scrollTop = 0; sheet.classList.add('show'); const x = box.querySelector('.x'); if (x) x.onclick = close; };
const close = () => sheet.classList.remove('show');
const head = t => `<div class="head"><h2>${t}</h2><button class="pill x" aria-label="Close">✕</button></div>`;
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
// while a sheet is up, the keyboard belongs to it: no typing into the spelling panel or skipping dialogue behind it
addEventListener('keydown', e => { if (!sheet.classList.contains('show')) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(); }, true);

// ---------------------------------------------------------------- going places
const go = hash => { if (hash === here[0]) { location.href = location.pathname + (hash ? '?again=' + Date.now() + hash : ''); return; } location.href = location.pathname + hash; };
const midScene = () => here[3] && $('title').classList.contains('gone') && !$('end').classList.contains('show');
function leave(hash, where) {
  if (!midScene()) return go(hash);
  open(`${head('Leave this scene?')}<p>Everything you’ve spelled is saved. When you come back to ${here[0] === '#home' || here[0] === '#ending' ? 'this part' : here[1] === 'Prologue' ? 'the Prologue' : here[1]}, you’ll start from the beginning of this scene.</p>
    <div class="row"><button class="pill" id="mNo">Keep playing</button><button class="btn" id="mYes">${where}</button></div>`);
  $('mNo').onclick = close; $('mYes').onclick = () => go(hash);
}
$('mHome').onclick = () => leave('', 'Go to the cover');
$('mChap').onclick = () => {
  open(head('Chapters') + PARTS.map((p, i) => { const n = sceneOf(p), note = p === here ? 'You are here' : !p[3] ? '' : n >= p[4] ? '✓ Finished' : n > 0 ? 'Started' : '';
    return `<button class="pill part ${p === here ? 'on' : ''}" data-part="${i}"><span>${p[1]}</span><i>${p[2]}</i><em>${note}</em></button>`; }).join(''));
  box.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { const p = PARTS[+b.dataset.part]; if (p === here) close(); else leave(p[0], 'Go to ' + (p[3] ? p[1] : p[2])); });
};

// ---------------------------------------------------------------- settings
function musicLevel() { return get('wren1-music', 'on') === 'off' ? 0 : +get('wren1-musicvol', 1); }
const ROWS = [
  ['Music', '', () => musicLevel(), v => { if (v) put('wren1-musicvol', v); else put('wren1-music', 'off'); const m = window.__music; if (m) { if (v) m.setVolume(v); m.setOn(v > 0); } else if (v) put('wren1-music', 'on'); }, [['Off', 0], ['Soft', 0.45], ['Full', 1]]],
  ['Sound effects', '', () => SET.sfx, v => { SET.sfx = v; put('wren1-sfx', v); buses.forEach(b => { b.gain.value = v; }); }, [['Off', 0], ['Soft', 0.4], ['Full', 1]]],
  ['Word voice', 'How fast new words are read aloud', () => SET.voice, v => { SET.voice = v; put('wren1-voice', v); }, [['Slower', 0.75], ['Normal', 1]]],
  ['Look at the word', 'How long a new word stays on the screen', () => SET.peek, v => { SET.peek = v; put('wren1-peek', v); }, [['Normal', 1], ['Longer', 1.8]]],
  ['Spelling words', 'Mix uses the whole bee list', () => +get('wren1-level', 0), v => { put('wren1-level', v); dispatchEvent(new CustomEvent('wren-level', { detail: v })); }, [['Mix', 0], ['One', 1], ['Two', 2], ['Three', 3]]],
  ['Story text', '', () => +get('wren1-text', 0), v => { put('wren1-text', v); document.body.classList.toggle('bigtext', !!v); }, [['Normal', 0], ['Larger', 1]]],
];
document.body.classList.toggle('bigtext', get('wren1-text', '0') === '1');
$('mSet').onclick = () => {
  open(head('Settings') + ROWS.map((r, i) => `<div class="set"><b>${r[0]}${r[1] ? `<small>${r[1]}</small>` : ''}</b><div class="seg" data-row="${i}">${r[4].map(o => `<button class="pill" data-v="${o[1]}">${o[0]}</button>`).join('')}</div></div>`).join('')
    + `<div class="set"><b>Word Tracker<small>Every bee word you’ve spelled</small></b><button class="pill" id="mTrack">Open</button></div>`
    + (here[3] ? `<div class="set"><b>Start ${here[1] === 'The Ending' ? 'this part' : here[1] === 'Prologue' ? 'the Prologue' : here[1]} over<small>Your spelled words are kept</small></b><button class="pill" id="mOver">Start over</button></div>` : '')
    + `<div class="set"><b>Reset the whole book<small>Erases every spelled word and every chapter’s progress</small></b><button class="pill warn" id="mReset">Reset</button></div>`);
  $('mReset').onclick = askReset;
  box.querySelectorAll('.seg').forEach(s => { const r = ROWS[+s.dataset.row], mark = () => s.querySelectorAll('.pill').forEach(b => { const on = +b.dataset.v === r[2](); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    mark(); s.querySelectorAll('.pill').forEach(b => b.onclick = () => { r[3](+b.dataset.v); mark(); }); });
  $('mTrack').onclick = () => { close(); $('trackBtn').click(); };
  if ($('mOver')) $('mOver').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Are you sure?'; b.classList.add('on'); return; } try { localStorage.removeItem(here[3]); } catch (err) {} location.href = location.pathname + '?again=' + Date.now() + here[0]; };
};

// a brand-new reader: forget every spelled word and all progress, keep the sound and text settings
const KEEP = ['wren1-music', 'wren1-musicvol', 'wren1-sfx', 'wren1-voice', 'wren1-peek', 'wren1-level', 'wren1-text'];
function askReset() {
  let n = 0; try { n = Object.keys(JSON.parse(get('wren1-spelled', '{}'))).length; } catch (e) {}
  open(`${head('Reset the whole book?')}<p>This erases ${n ? `all <b>${n}</b> word${n === 1 ? '' : 's'} in the Word Tracker` : 'the Word Tracker'} and the progress in every chapter, and starts again from the very beginning. It can’t be undone. Ask a grown-up if you’re not sure!</p>
    <div class="row"><button class="btn" id="mNo">Keep everything</button><button class="pill warn" id="mYes">Erase and start over</button></div>`);
  $('mNo').onclick = close;
  $('mYes').onclick = () => { try { Object.keys(localStorage).filter(k => k.startsWith('wren1-') && !KEEP.includes(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.href = location.pathname + '?again=' + Date.now(); };
}

// ---------------------------------------------------------------- pick up where you left off
// Starting a part remembers it. The cover asks resume() what its big button should say and where it should go.
export function ready() {   // main.js calls this once the page has drawn its title
  if (here[3]) $('title').addEventListener('click', e => { if (e.target.closest('#start, #restart')) put('wren1-last', here[0]); }, true);
}
function resume() {
  const story = PARTS.filter(p => p[3]), name = p => p[1] === 'Prologue' ? 'the Prologue' : p[1] === 'The Ending' ? 'the Ending' : p[1];
  const last = story.find(p => p[0] === get('wren1-last', '')) || [...story].reverse().find(p => sceneOf(p) > 0);
  if (!last) return { fresh: true, hash: '#prologue', label: 'Open the Book' };
  if (sceneOf(last) < last[4]) return { hash: last[0], label: 'Continue ' + name(last) };
  const next = story[story.indexOf(last) + 1];   // that part is finished: on to the next one
  return next ? { hash: next[0], label: (next[1] === last[1] ? 'Continue ' : 'Begin ') + name(next) } : { hash: '#prologue', label: 'Read It Again' };
}
window.__menu = { resume, go };
