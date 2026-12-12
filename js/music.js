// The score. Five original pieces (tools/music/compose.py renders them) played through Web Audio,
// because iPad Safari ignores the volume of <audio> elements and leaves a gap when they loop.
//   music.cue('theme')      crossfade to a piece (it loops until the next cue)
//   music.cue(null)         fade to silence
//   music.duck(true)        sink under a spelling round, so "Hear it" stays clear
// Music starts only after the player's first tap (browsers require it). A ♪ button turns it off and on.
const TRACKS = { theme: 0.9, hall: 0.85, journey: 0.8, mystery: 0.95, home: 0.85, unspeller: 0.95, farewell: 0.85, maple: 0.62, porch: 0.62 };   // per-piece level
const KEY = 'wren1-music';
let vol = 1; try { vol = +(localStorage.getItem('wren1-musicvol') || 1); } catch (e) {}   // Soft or Full, from Settings
let ctx = null, bus = null, on = true, wanted = null, current = null, ducked = false;
const buffers = {}, loading = {};
try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

function ensure() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    bus = ctx.createGain(); bus.isMusic = true; bus.gain.value = on ? vol : 0; bus.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function load(name) {
  if (buffers[name]) return Promise.resolve(buffers[name]);
  if (!loading[name]) loading[name] = fetch(`assets/music/${name}.m4a?v=1`).then(r => r.arrayBuffer())
    .then(a => new Promise((ok, no) => ensure().decodeAudioData(a, ok, no))).then(b => (buffers[name] = b));
  return loading[name];
}
function level(name) { return (TRACKS[name] || 0.8) * (ducked ? 0.35 : 1) * 0.55; }
function fadeOut(tr, secs) {
  const t = ctx.currentTime; tr.gain.gain.cancelScheduledValues(t); tr.gain.gain.setValueAtTime(tr.gain.gain.value, t);
  tr.gain.gain.linearRampToValueAtTime(0, t + secs); setTimeout(() => { try { tr.src.stop(); } catch (e) {} }, secs * 1000 + 100);
}

async function cue(name, { fade = 2.5, from = 0 } = {}) {
  wanted = name;
  if (!ctx) return;                       // not unlocked yet: start() will play whatever was wanted last
  if (current && current.name === name) return;
  if (current) { fadeOut(current, fade); current = null; }
  if (!name) return;
  const buf = await load(name);
  if (wanted !== name || (current && current.name === name)) return;
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const gain = ctx.createGain(); gain.gain.value = 0; src.connect(gain); gain.connect(bus);
  const t = ctx.currentTime; gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(level(name), t + Math.max(0.05, fade));
  src.start(t, from % buf.duration);
  current = { name, src, gain };
}
function start() { ensure(); const w = wanted; wanted = null; if (w) cue(w, { fade: 1.5 }); }
function duck(v) {
  if (ducked === v) return; ducked = v;
  if (ctx && current) { const t = ctx.currentTime; current.gain.gain.cancelScheduledValues(t); current.gain.gain.setValueAtTime(current.gain.gain.value, t); current.gain.gain.linearRampToValueAtTime(level(current.name), t + 0.8); }
}
function setOn(v) {
  on = v; try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {}
  if (ctx) { const t = ctx.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(v ? vol : 0, t + 0.6); }
  btn.classList.toggle('off', !v); btn.setAttribute('aria-label', v ? 'Turn music off' : 'Turn music on');
}

// the ♪ button, and ducking whenever a spelling panel is open
const css = document.createElement('style');
css.textContent = `#musicBtn { position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: max(22px, env(safe-area-inset-bottom)); z-index: 6;
  width: 48px; height: 48px; padding: 0; border-radius: 50%; font-size: 22px; line-height: 1; background: rgba(20,14,36,.8); }
  #musicBtn.off { opacity: .55; } #musicBtn.off::after { content: ''; position: absolute; left: 11px; right: 11px; top: 50%; height: 2px; background: currentColor; transform: rotate(-40deg); }
  body.talking #musicBtn, body.spelling #musicBtn { display: none; }`;
document.head.appendChild(css);
const btn = document.createElement('button'); btn.id = 'musicBtn'; btn.className = 'pill'; btn.textContent = '♪';
btn.onclick = e => { e.stopPropagation(); ensure(); setOn(!on); if (on && wanted) start(); };
document.body.appendChild(btn); setOn(on);
new MutationObserver(() => duck(document.body.classList.contains('spelling'))).observe(document.body, { attributes: true, attributeFilter: ['class'] });
// the first tap anywhere unlocks audio (the Begin button is usually that tap)
addEventListener('pointerdown', function first() { removeEventListener('pointerdown', first, true); start(); }, true);

export const music = { cue, start, duck, setOn, setVolume: v => { vol = v; }, preload: n => load(n).catch(() => {}), get current() { return current && current.name; } };
window.__music = music;
