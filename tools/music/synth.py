"""A small offline orchestra for the Wren Ashby score.

Every instrument is built from scratch (additive partials, band-limited wavetables, shaped noise), mixed in
stereo, and sent through a synthetic concert-hall reverb. Pieces are rendered as seamless loops: the reverb
tail that runs past the end is folded back onto the start, so the music can repeat forever without a seam.
"""
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
TAB = 4096
_rng = np.random.default_rng(7)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    """'C#5', 'Bb3', 'E4' -> MIDI number. Numbers pass straight through."""
    if isinstance(name, (int, float)):
        return name
    n = NOTE[name[0]]; i = 1
    while i < len(name) and name[i] in '#b':
        n += 1 if name[i] == '#' else -1; i += 1
    return n + 12 * (int(name[i:]) + 1)


def hz(m):
    return 440.0 * 2 ** ((midi(m) - 69) / 12)


# ------------------------------------------------------------------ building blocks
_tables = {}
def table(kind, f):
    """A single-cycle wavetable whose spectrum is already shaped for this pitch (so no filters are needed)."""
    key = (kind, int(round(12 * np.log2(f / 55.0))))
    if key in _tables:
        return _tables[key]
    x = np.arange(TAB) / TAB
    w = np.zeros(TAB)
    nyq = 18000.0
    if kind == 'string':      # bowed string: saw-like, warm roll-off, a little body resonance
        fc = 2600.0
        for k in range(1, int(nyq / f) + 1):
            a = (1 / k) / (1 + (k * f / fc) ** 2.2) * (1 + 0.6 * np.exp(-((k * f - 450) / 260) ** 2))
            w += a * np.sin(2 * np.pi * k * x)
    elif kind == 'cello':
        fc = 1500.0
        for k in range(1, int(nyq / f) + 1):
            a = (1 / k) / (1 + (k * f / fc) ** 2.4) * (1 + 0.8 * np.exp(-((k * f - 300) / 200) ** 2))
            w += a * np.sin(2 * np.pi * k * x)
    elif kind == 'horn':      # french horn: round, few bright partials
        fc = 950.0
        for k in range(1, int(nyq / f) + 1):
            a = (1 / k ** 0.8) / (1 + (k * f / fc) ** 3)
            w += a * np.sin(2 * np.pi * k * x)
    elif kind == 'brass':     # trumpets/trombones for the fanfares: brighter
        fc = 2200.0
        for k in range(1, int(nyq / f) + 1):
            a = (1 / k ** 0.7) / (1 + (k * f / fc) ** 3)
            w += a * np.sin(2 * np.pi * k * x)
    elif kind == 'choir':     # "aah": harmonics lifted near the vowel formants
        for k in range(1, int(nyq / f) + 1):
            fk = k * f
            a = 0.25 / k + sum(g * np.exp(-((fk - F) / bw) ** 2) for F, bw, g in ((750, 110, 1.0), (1150, 140, 0.55), (2800, 260, 0.18)))
            w += a * np.sin(2 * np.pi * k * x)
    elif kind == 'reed':      # clarinet: odd harmonics
        fc = 2000.0
        for k in range(1, int(nyq / f) + 1, 2):
            w += (1 / k) / (1 + (k * f / fc) ** 2) * np.sin(2 * np.pi * k * x)
    w /= np.max(np.abs(w)) + 1e-9
    w = np.append(w, w[0])
    _tables[key] = w
    return w


def osc(tab, freq, n):
    """Play a wavetable at a (possibly varying) frequency."""
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    ph = np.cumsum(f / SR) % 1.0
    return np.interp(ph * TAB, np.arange(TAB + 1), tab)


def env(n, a, r, dur_n, curve=1.0):
    """Attack-sustain-release envelope over n samples; dur_n = when the note is let go."""
    t = np.arange(n)
    e = np.ones(n)
    an = max(1, int(a * SR))
    e[:an] = (t[:an] / an) ** curve
    rn = max(1, int(r * SR))
    rel = t >= dur_n
    e[rel] *= np.exp(-(t[rel] - dur_n) / (rn / 4.0))
    return e


def vibrato(n, rate=5.3, cents=10, delay=0.35, seed=0):
    t = np.arange(n) / SR
    depth = np.clip((t - delay) / 0.6, 0, 1) * cents
    ph = seed * 1.7
    return 2 ** (depth * np.sin(2 * np.pi * rate * t + ph) / 1200)


def lowpass(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), btype='low', output='sos')
    return sosfilt(sos, x)


def highpass(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), btype='high', output='sos')
    return sosfilt(sos, x)


def noise(n):
    return _rng.standard_normal(n)


# ------------------------------------------------------------------ instruments: (freq, seconds, velocity) -> mono samples
def strings(f, dur, vel=0.7, attack=0.22, release=0.7, kind='string', voices=4, detune=7):
    n = int((dur + release) * SR); dn = int(dur * SR)
    out = np.zeros(n)
    tab = table(kind, f)
    for v in range(voices):
        cents = (v - (voices - 1) / 2) * detune / max(1, voices - 1) * 2
        fr = f * 2 ** (cents / 1200) * vibrato(n, 5.0 + 0.4 * v, 9, 0.3, v)
        out += osc(tab, fr, n) * (0.9 + 0.2 * _rng.random())
    out /= voices
    # a soft bow noise at the start of each note
    bn = min(n, int(0.12 * SR))
    out[:bn] += highpass(noise(bn), 2500) * 0.015 * np.linspace(1, 0, bn)
    return out * env(n, attack, release, dn, 1.4) * vel


def cello(f, dur, vel=0.7, attack=0.15, release=0.6):
    return strings(f, dur, vel, attack, release, kind='cello', voices=3, detune=5)


def pizz(f, dur, vel=0.7):
    n = int(1.2 * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 14):
        if k * f > 12000: break
        out += np.sin(2 * np.pi * k * f * t) * (1 / k ** 1.6) * np.exp(-t * (4 + 1.8 * k))
    return out * vel * 0.9


def harp(f, dur, vel=0.7):
    n = int(min(4.0, 1.2 + 260 / f) * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 18):
        if k * f > 14000: break
        out += np.sin(2 * np.pi * k * f * t + k) * (1 / k ** 1.35) * np.exp(-t * (0.9 + 0.55 * k) * (f / 400) ** 0.3)
    a = int(0.003 * SR); out[:a] *= np.linspace(0, 1, a)
    return out * vel * 0.8


def celesta(f, dur, vel=0.7):
    """The bell-like keyboard of every winter-night film score: a pure tone with a ringing 4th partial."""
    n = int(min(3.5, 1.4 + 300 / f) * SR); t = np.arange(n) / SR
    tau = 1.6 * (523 / f) ** 0.35
    out = np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
    out += 0.28 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / (tau * 0.35))
    out += 0.08 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (tau * 0.5))
    out += 0.05 * np.sin(2 * np.pi * 6.97 * f * t) * np.exp(-t / 0.08)
    a = int(0.002 * SR); out[:a] *= np.linspace(0, 1, a)
    # the felt hammer: a tiny soft click
    cn = int(0.01 * SR); out[:cn] += highpass(noise(cn), 3000) * 0.02
    return out * vel


def glock(f, dur, vel=0.7):
    n = int(2.6 * SR); t = np.arange(n) / SR
    out = np.sin(2 * np.pi * f * t) * np.exp(-t / 1.4) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.45) + 0.12 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.18)
    return out * vel * 0.6


def horn(f, dur, vel=0.7, attack=0.09, release=0.4, kind='horn'):
    n = int((dur + release) * SR); dn = int(dur * SR)
    tab = table(kind, f)
    out = np.zeros(n)
    for v in range(2):
        fr = f * 2 ** ((v - 0.5) * 6 / 1200) * vibrato(n, 4.6, 5, 0.45, v + 3)
        out += osc(tab, fr, n)
    out /= 2
    # brass gets brighter as it gets louder: add a filtered copy weighted by velocity
    out = out * (0.6 + 0.4 * vel) + lowpass(out, 600) * (1 - vel) * 0.5
    return out * env(n, attack, release, dn, 1.8) * vel


def trumpet(f, dur, vel=0.7, attack=0.04, release=0.25):
    return horn(f, dur, vel, attack, release, kind='brass') * 0.8


def flute(f, dur, vel=0.6, attack=0.08, release=0.3):
    n = int((dur + release) * SR); dn = int(dur * SR); t = np.arange(n) / SR
    fr = f * vibrato(n, 5.2, 14, 0.25, 9)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    out = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    out += lowpass(highpass(noise(n), 1500), 5000) * 0.05
    return out * env(n, attack, release, dn, 1.5) * vel * 0.7


def clarinet(f, dur, vel=0.6, attack=0.06, release=0.3):
    n = int((dur + release) * SR); dn = int(dur * SR)
    out = osc(table('reed', f), f * vibrato(n, 4.8, 5, 0.4, 11), n)
    return out * env(n, attack, release, dn, 1.3) * vel * 0.6


def choir(f, dur, vel=0.6, attack=0.5, release=1.0):
    n = int((dur + release) * SR); dn = int(dur * SR)
    tab = table('choir', f); out = np.zeros(n)
    for v in range(4):
        fr = f * 2 ** ((v - 1.5) * 5 / 1200) * vibrato(n, 4.6 + 0.3 * v, 14, 0.5, v + 20)
        out += osc(tab, fr, n)
    out /= 4
    out += lowpass(highpass(noise(n), 900), 4000) * 0.02   # breath
    return out * env(n, attack, release, dn, 1.6) * vel


def timpani(f, dur, vel=0.8):
    n = int(2.8 * SR); t = np.arange(n) / SR
    bend = 1 + 0.04 * np.exp(-t * 30)
    out = np.zeros(n)
    for r, g, tau in ((1, 1, 1.4), (1.5, 0.5, 0.8), (1.98, 0.3, 0.6), (2.44, 0.18, 0.4)):
        out += g * np.sin(2 * np.pi * np.cumsum(f * r * bend) / SR) * np.exp(-t / tau)
    tn = int(0.05 * SR); out[:tn] += lowpass(noise(tn), 1200) * 0.6 * np.linspace(1, 0, tn)
    return out * vel * 0.9


def timp_roll(f, dur, v0=0.2, v1=0.9):
    n = int((dur + 2.5) * SR); out = np.zeros(n)
    hits = int(dur * 14)
    for i in range(hits):
        s = int(i / 14 * SR + _rng.random() * 0.01 * SR)
        v = v0 + (v1 - v0) * i / max(1, hits - 1)
        h = timpani(f, 0.1, v * (0.85 + 0.3 * _rng.random()))
        out[s:s + len(h)] += h[:n - s] * 0.55
    return out


def cymbal_swell(dur, vel=0.5):
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    e = np.where(t < dur, (t / dur) ** 2.5, np.exp(-(t - dur) * 2.2))
    return highpass(noise(n), 5000, 4) * e * vel * 0.25


def chime_wind(dur, vel=0.4, base=1568):
    """A shimmer of tiny random high bells (magic in the air)."""
    n = int((dur + 3) * SR); out = np.zeros(n)
    for i in range(int(dur * 9)):
        s = int(_rng.random() * dur * SR)
        f = base * 2 ** (_rng.integers(0, 14) / 12)
        h = glock(f, 0.1, vel * (0.3 + 0.7 * _rng.random()))
        out[s:s + len(h)] += h[:n - s] * 0.4
    return out


# ------------------------------------------------------------------ modern kit (for the Maple Street / home cue)
def epiano(f, dur, vel=0.6):
    """Electric piano: a soft FM bell with a little tine at the start and a slow tremolo."""
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR
    idx = 1.6 * np.exp(-t * 3.0) + 0.25
    out = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    out += 0.18 * np.sin(2 * np.pi * 7 * f * t) * np.exp(-t * 28)          # tine
    e = np.exp(-t * (1.2 + f / 900)); rel = t >= dur; e[rel] *= np.exp(-(t[rel] - dur) * 9)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.6 * t)
    a = int(0.004 * SR); out[:a] *= np.linspace(0, 1, a)
    return out * e * trem * vel * 0.55


def pluck(f, dur, vel=0.6):
    """Nylon-ish guitar pluck (Karplus-Strong)."""
    n = int(min(2.5, dur + 0.8) * SR); p = max(2, int(SR / f))
    buf = lowpass(noise(p), min(9000, f * 9)); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    rel = int(dur * SR)
    if rel < n: out[rel:] *= np.exp(-np.arange(n - rel) / (0.05 * SR))
    return lowpass(out, 6000) * vel * 0.9


def bass(f, dur, vel=0.7):
    """Round synth bass: a filtered saw with a short pluck and a sine underneath."""
    n = int((dur + 0.2) * SR); t = np.arange(n) / SR
    saw = 2 * ((f * t) % 1.0) - 1
    x = lowpass(saw, 380 + 900 * np.exp(-6 * 0.0)) * 0.5 + np.sin(2 * np.pi * f * t) * 0.8
    e = env(n, 0.006, 0.08, int(dur * SR)) * (0.75 + 0.25 * np.exp(-t * 6))
    return x * e * vel * 0.8


def lead(f, dur, vel=0.5, attack=0.02, release=0.2):
    """A soft, rounded synth lead (filtered square + sine), with a touch of vibrato."""
    n = int((dur + release + 0.05) * SR); t = np.arange(n) / SR
    fr = f * vibrato(n, 5.5, 8, 0.25)
    ph = np.cumsum(fr / SR) % 1.0
    sq = np.where(ph < 0.5, 1.0, -1.0)
    x = lowpass(sq, min(3200, f * 4)) * 0.35 + np.sin(2 * np.pi * ph) * 0.7
    return x * env(n, attack, release, int(dur * SR)) * vel * 0.6


def kick(f, dur, vel=0.9):
    n = int(0.35 * SR); t = np.arange(n) / SR
    fr = 48 + 110 * np.exp(-t * 32); ph = np.cumsum(fr / SR)
    x = np.sin(2 * np.pi * ph) * np.exp(-t * 9) + lowpass(noise(n), 3000) * np.exp(-t * 120) * 0.15
    return x * vel


def snare(f, dur, vel=0.7):
    n = int(0.3 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5
    sn = highpass(lowpass(noise(n), 7500), 1200) * np.exp(-t * 16) * 0.55
    return (body + sn) * vel


def clap(f, dur, vel=0.6):
    n = int(0.3 * SR); t = np.arange(n) / SR
    e = np.zeros(n)
    for d in (0.0, 0.011, 0.022): e += (t >= d) * np.exp(-np.clip(t - d, 0, None) * 140)
    e += (t >= 0.03) * np.exp(-np.clip(t - 0.03, 0, None) * 14) * 0.6
    return lowpass(highpass(noise(n), 900), 6000) * e * vel * 0.55


def hat(f, dur, vel=0.4):
    n = int((0.05 if dur < 0.3 else 0.22) * SR); t = np.arange(n) / SR
    k = 70 if dur < 0.3 else 16
    return highpass(noise(n), 7000) * np.exp(-t * k) * vel * 0.5


def shaker(f, dur, vel=0.3):
    n = int(0.09 * SR); t = np.arange(n) / SR
    e = np.minimum(t / 0.02, 1) * np.exp(-t * 40)
    return highpass(noise(n), 5000) * e * vel * 0.45


INSTR = dict(strings=strings, cello=cello, pizz=pizz, harp=harp, celesta=celesta, glock=glock, horn=horn, trumpet=trumpet,
             flute=flute, clarinet=clarinet, choir=choir, timpani=timpani,
             epiano=epiano, pluck=pluck, bass=bass, lead=lead, kick=kick, snare=snare, clap=clap, hat=hat, shaker=shaker)


# ------------------------------------------------------------------ a score: notes placed in bars and beats
class Score:
    def __init__(self, bpm, beats_per_bar, bars, tail=4.0):
        self.bpm, self.bpb, self.bars = bpm, beats_per_bar, bars
        self.spb = 60.0 / bpm
        self.length = bars * beats_per_bar * self.spb
        self.N = int(round(self.length * SR))
        n = self.N + int(tail * SR)
        self.L = np.zeros(n); self.R = np.zeros(n)
        self.groups = {}

    def t(self, bar, beat=1.0):
        return ((bar - 1) * self.bpb + (beat - 1)) * self.spb

    def place(self, x, time, pan=0.0, gain=1.0, group='main'):
        s = int(round(time * SR))
        if s >= len(self.L):
            return
        x = x[:len(self.L) - s] * gain
        # equal-power pan, plus a few ms of delay on the far side for width
        lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        d = int(abs(pan) * 0.0007 * SR)
        if pan >= 0:
            self.R[s:s + len(x)] += x * rg
            e = min(len(self.L), s + d + len(x)); self.L[s + d:e] += (x * lg)[:e - s - d]
        else:
            self.L[s:s + len(x)] += x * lg
            e = min(len(self.R), s + d + len(x)); self.R[s + d:e] += (x * rg)[:e - s - d]

    def note(self, inst, bar, beat, beats, m, vel=0.7, pan=0.0, gain=1.0, **kw):
        f = hz(m)
        x = INSTR[inst](f, beats * self.spb, vel, **kw)
        self.place(x, self.t(bar, beat), pan, gain)

    def line(self, inst, bar, beat, notes, vel=0.7, pan=0.0, gain=1.0, legato=1.0, **kw):
        """notes: [('D5', 1), ('E5', 0.5), (None, 0.5) rest, ...] in beats, starting at bar/beat."""
        pos = (bar - 1) * self.bpb + (beat - 1)
        for nm, b in notes:
            if nm is not None:
                v = vel[0] if isinstance(vel, tuple) else vel
                self.note(inst, 1, 1 + pos, b * legato, nm, v, pan, gain, **kw)
            pos += b
        return pos

    def chord(self, inst, bar, beat, beats, names, vel=0.6, pan=0.0, gain=1.0, spread=0.6, **kw):
        k = len(names)
        for i, nm in enumerate(names):
            p = pan + (i - (k - 1) / 2) / max(1, k - 1) * spread if k > 1 else pan
            self.note(inst, bar, beat, beats, nm, vel, max(-1, min(1, p)), gain / np.sqrt(k), **kw)

    def raw(self, x, bar, beat=1, pan=0.0, gain=1.0):
        self.place(x, self.t(bar, beat), pan, gain)

    def render(self, wet=0.32, room=2.8, bright=5200):
        L, R = self.L, self.R
        # the hall: early reflections plus a long dark tail, different noise on each side
        n = int(room * SR); t = np.arange(n) / SR
        decay = np.exp(-6.9 * t / room)
        irL = lowpass(noise(n), bright) * decay; irR = lowpass(noise(n), bright) * decay
        pre = int(0.025 * SR)
        irL = np.concatenate([np.zeros(pre), irL]); irR = np.concatenate([np.zeros(pre), irR])
        for d, g in ((0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)):
            irL[int(d * SR)] += g; irR[int((d + 0.003) * SR)] += g
        irL = highpass(irL, 260, 2); irR = highpass(irR, 260, 2)          # a hall that rings, not booms
        irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
        wL = fftconvolve(L, irL)[:len(L)]; wR = fftconvolve(R, irR)[:len(R)]
        oL = L * (1 - wet) + wL * wet * 3.0; oR = R * (1 - wet) + wR * wet * 3.0
        # fold everything past the loop point back onto the start, so the loop is seamless
        N = self.N
        for o in (oL, oR):
            tail = o[N:]
            o[:len(tail)] += tail
        st = np.stack([oL[:N], oR[:N]], axis=1)
        st = lowpass(st.T, 15000).T
        st = highpass(st.T, 38, 2).T
        # gently thin the low-mids (120-250 Hz) where pizz, cello and timpani pile up
        lo = lowpass(highpass(st.T, 110, 2), 260, 2).T
        st = st - lo * 0.35
        peak = np.max(np.abs(st)) + 1e-9
        st = np.tanh(st / peak * 1.25) / np.tanh(1.25) * 0.89
        return st


def write_wav(path, st):
    import wave
    data = (np.clip(st, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
