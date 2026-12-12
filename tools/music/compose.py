"""The Wren Ashby score: five original pieces in the style of a magical-school film score
(celesta, waltz time, harp, strings, horns, choir). Every melody here is new.

    python3 tools/music/compose.py            # renders all tracks into assets/music/*.m4a
    python3 tools/music/compose.py theme      # just one
"""
import os, sys, subprocess
from synth import Score, write_wav, chime_wind, cymbal_swell, timp_roll

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'assets', 'music')

CH = {'Dm': 'D F A', 'C': 'C E G', 'A': 'A C# E', 'A7': 'A C# E G', 'Gm': 'G Bb D', 'F': 'F A C', 'C7': 'C E G Bb', 'Bb': 'Bb D F',
      'D': 'D F# A', 'Bm': 'B D F#', 'G': 'G B D', 'Em': 'E G B', 'Am': 'A C E', 'B7': 'B D# F# A', 'Cmaj7': 'C E G B',
      'Amadd9': 'A C E B', 'Emadd9': 'E G B F#', 'Fmaj7': 'F A C E', 'Dsus': 'D G A', 'Asus': 'A D E',
      'Eb': 'Eb G Bb', 'Cm': 'C Eb G', 'D7': 'D F# A C', 'E': 'E G# B', 'F#m': 'F# A C#', 'E7': 'E G# B D', 'Dmaj7': 'D F# A C#', 'Ab': 'Ab C Eb', 'Fm': 'F Ab C', 'G7': 'G B D F', 'Db': 'Db F Ab'}


def notes(ch, octs):
    """chord name + list of octaves for each chord tone in order -> ['D3', 'F3', ...]"""
    tones = CH[ch].split()
    return [f'{tones[i % len(tones)]}{o}' for i, o in enumerate(octs)]


def root(ch, o):
    return f"{CH[ch].split()[0]}{o}"


def pad(sc, inst, bar, nbars, ch, octs, vel=0.4, pan=0.0, gain=1.0, **kw):
    sc.chord(inst, bar, 1, nbars * sc.bpb, notes(ch, octs), vel, pan, gain, **kw)


def waltz(sc, bar, ch, vel=0.55, bass=2, gain=1.0):
    sc.note('pizz', bar, 1, 1, root(ch, bass), vel, -0.2, gain * 1.0)
    for b in (2, 3):
        sc.chord('harp', bar, b, 1, notes(ch, [4, 4, 4])[:3], vel * 0.8, 0.25, gain * 0.9)


def arp(sc, inst, bar, ch, octs, step=0.5, vel=0.5, pan=0.0, gain=1.0, beats=None):
    ns = notes(ch, octs); beats = beats or sc.bpb
    k = 0; b = 0.0
    while b < beats - 1e-6:
        sc.note(inst, bar, 1 + b, step * 2, ns[k % len(ns)], vel, pan, gain)
        k += 1; b += step


def render(name, sc, **kw):
    os.makedirs(OUT, exist_ok=True)
    st = sc.render(**kw)
    wav = os.path.join(OUT, name + '.wav'); write_wav(wav, st)
    m4a = os.path.join(OUT, name + '.m4a')
    # every track to the same loudness (-16 LUFS, quiet enough to sit under the dialogue)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:linear=true', '-ar', '44100',
                    '-c:a', 'aac', '-b:a', '128k', m4a], check=True)
    os.remove(wav)
    print(f'{name}: {sc.length:.1f} s -> {m4a}')


# ====================================================================== 1. Quillmoor (the main theme)
# D minor waltz. A celesta tells the tune alone first, then the whole orchestra takes it.
THEME_A = [('A4', 1), ('D5', 1), ('F5', 1), ('E5', 2), ('D5', 1), ('C#5', 1), ('D5', 1), ('E5', 1), ('A4', 3),
           ('Bb4', 1), ('D5', 1), ('G5', 1), ('F5', 2), ('E5', 1), ('D5', 1), ('F5', 0.5), ('E5', 0.5), ('C#5', 1), ('D5', 3)]
THEME_B = [('C5', 1), ('F5', 1), ('A5', 1), ('G5', 2), ('F5', 1), ('E5', 1), ('G5', 1), ('Bb5', 1), ('A5', 3),
           ('Bb5', 1), ('A5', 1), ('G5', 1), ('F5', 1), ('E5', 1), ('D5', 1), ('C#5', 1), ('E5', 1), ('A5', 1), ('D5', 3)]
THEME_CH = ['Dm', 'C', 'A', 'A', 'Gm', 'Dm', 'A7', 'Dm', 'F', 'C', 'C7', 'F', 'Gm', 'Dm', 'A7', 'Dm']


def up(line, n=12):
    from synth import midi
    return [(None if a is None else midi(a) + n, b) for a, b in line]


def theme():
    sc = Score(104, 3, 40)
    # intro: a celesta turning in the dark, strings breathing underneath
    for i, ch in enumerate(['Dm', 'Bb', 'Gm', 'A']):
        arp(sc, 'celesta', 1 + i, ch, [5, 5, 5, 6, 5, 5], 0.5, 0.42, 0.25)
        pad(sc, 'strings', 1 + i, 1, ch, [3, 3, 4], 0.22, gain=0.9)
    sc.raw(chime_wind(10, 0.35), 1)
    # A+B on celesta with harp waltz
    sc.line('celesta', 5, 1, THEME_A + THEME_B, 0.62, 0.15)
    sc.line('flute', 13, 1, THEME_B, 0.28, -0.3, 0.6)
    for i, ch in enumerate(THEME_CH):
        waltz(sc, 5 + i, ch, 0.42)
        pad(sc, 'strings', 5 + i, 1, ch, [3, 4, 4], 0.2, gain=0.8)
    # the full orchestra
    sc.raw(cymbal_swell(3 * 60 / 104 * 2, 0.6), 19)
    sc.line('strings', 21, 1, THEME_A + THEME_B, 0.62, -0.15, 1.15, attack=0.08)
    sc.line('strings', 21, 1, up(THEME_A + THEME_B), 0.38, 0.25, 0.55, attack=0.1)
    sc.line('celesta', 21, 1, up(THEME_A + THEME_B), 0.35, 0.35, 0.4)
    counter = ['F4', 'G4', 'E4', 'E4', 'D4', 'F4', 'E4', 'F4', 'A4', 'G4', 'Bb4', 'A4', 'Bb4', 'A4', 'G4', 'F4']
    for i, ch in enumerate(THEME_CH):
        b = 21 + i
        sc.note('horn', b, 1, 3, counter[i], 0.5, -0.35, 0.8)
        sc.note('cello', b, 1, 3, root(ch, 2), 0.55, -0.1, 1.0)
        sc.note('pizz', b, 2, 1, root(ch, 3), 0.35, 0.2); sc.note('pizz', b, 3, 1, root(ch, 3), 0.3, 0.2)
        pad(sc, 'choir', b, 1, ch, [4, 4, 5], 0.26, gain=0.7)
        if i in (0, 8): sc.note('timpani', b, 1, 1, 'D2' if i == 0 else 'F2', 0.7)
    sc.raw(timp_roll(*[2 ** ((38 - 69) / 12) * 440], dur=3 * 60 / 104 * 1.8, v0=0.15, v1=0.7), 35, 1.5)
    # coda: the celesta again, alone, and back to the start
    for i, ch in enumerate(['Dm', 'Gm', 'Dm', 'A']):
        arp(sc, 'celesta', 37 + i, ch, [5, 5, 5, 6, 5, 5], 0.5, 0.36 - i * 0.04, 0.25)
        pad(sc, 'strings', 37 + i, 1, ch, [2, 3, 4], 0.2, gain=0.8)
    render('theme', sc)


# ====================================================================== 2. The Hall of Echoes (a processional)
HALL_A = [('D5', 2), ('A4', 1), ('D5', 1), ('F#5', 3), ('E5', 1), ('D5', 1), ('E5', 1), ('F#5', 1), ('G5', 1), ('A5', 4),
          ('B5', 2), ('A5', 1), ('G5', 1), ('F#5', 2), ('E5', 2), ('G5', 1), ('F#5', 1), ('E5', 1), ('C#5', 1), ('D5', 4)]
HALL_ACH = ['D', 'Bm', 'G', 'A', 'G', 'D', 'A7', 'D']
HALL_B = [('F#5', 1.5), ('E5', 0.5), ('D5', 1), ('B4', 1), ('C#5', 2), ('A4', 2), ('D5', 1.5), ('C#5', 0.5), ('B4', 1), ('G4', 1), ('A4', 4),
          ('B4', 1), ('C#5', 1), ('D5', 1), ('E5', 1), ('F#5', 2), ('D5', 2), ('E5', 1.5), ('F#5', 0.5), ('E5', 1), ('C#5', 1), ('D5', 2), ('A4', 2)]
HALL_BCH = ['Bm', 'A', 'G', 'A', 'G', 'D', 'A', 'D']


def hall():
    sc = Score(80, 4, 28)
    # fanfare
    sc.line('trumpet', 1, 1, [('D4', 2 / 3), ('A4', 2 / 3), ('D5', 2 / 3), ('F#5', 2), ('A4', 1), ('D5', 3), (None, 1)], 0.6, 0.2, 0.8)
    sc.line('horn', 1, 1, [('D3', 2 / 3), ('A3', 2 / 3), ('D4', 2 / 3), ('A4', 2), ('F#4', 1), ('F#4', 3)], 0.55, -0.3, 0.8)
    sc.note('timpani', 1, 1, 1, 'D2', 0.8); sc.note('timpani', 1, 3, 1, 'A1', 0.6); sc.note('timpani', 2, 1, 1, 'D2', 0.8)
    pad(sc, 'strings', 1, 2, 'D', [2, 3, 4], 0.3)
    # A: horns and violas sing it, choir underneath
    sc.line('horn', 3, 1, HALL_A, 0.6, -0.2, 1.0)
    sc.line('strings', 3, 1, HALL_A, 0.4, 0.2, 0.7, attack=0.12)
    for i, ch in enumerate(HALL_ACH):
        b = 3 + i
        pad(sc, 'choir', b, 1, ch, [3, 4, 4], 0.3, gain=0.8)
        sc.note('cello', b, 1, 4, root(ch, 2), 0.55)
        sc.note('timpani', b, 1, 1, root(ch, 2) if ch[0] in 'DGA' else 'D2', 0.45)
        arp(sc, 'harp', b, ch, [4, 4, 4, 5], 0.5, 0.3, 0.4)
    # B: quiet, warm, a little secret
    sc.line('celesta', 11, 1, HALL_B, 0.55, 0.2)
    sc.line('flute', 11, 1, HALL_B, 0.3, -0.3, 0.7)
    for i, ch in enumerate(HALL_BCH):
        b = 11 + i
        pad(sc, 'strings', b, 1, ch, [3, 3, 4], 0.26, gain=0.9)
        arp(sc, 'harp', b, ch, [3, 4, 4, 5, 4, 4, 5, 4], 0.5, 0.35, -0.2, 0.7)
        sc.note('pizz', b, 1, 1, root(ch, 2), 0.45)
    sc.raw(chime_wind(10, 0.3), 11)
    # A again, everyone
    sc.raw(cymbal_swell(60 / 80 * 4, 0.6), 18)
    sc.line('strings', 19, 1, HALL_A, 0.65, -0.2, 1.1, attack=0.07)
    sc.line('strings', 19, 1, up(HALL_A), 0.4, 0.25, 0.6, attack=0.1)
    sc.line('trumpet', 19, 1, HALL_A, 0.5, 0.1, 0.55)
    counter = [('A4', 4), ('B4', 4), ('B4', 4), ('C#5', 4), ('D5', 4), ('A4', 4), ('A4', 2), ('G4', 2), ('F#4', 4)]
    sc.line('horn', 19, 1, counter, 0.55, -0.4, 0.9)
    for i, ch in enumerate(HALL_ACH):
        b = 19 + i
        pad(sc, 'choir', b, 1, ch, [4, 4, 5], 0.32, gain=0.8)
        sc.note('cello', b, 1, 4, root(ch, 2), 0.6)
        sc.note('timpani', b, 1, 1, root(ch, 2) if ch[0] in 'DGA' else 'D2', 0.55); sc.note('timpani', b, 3, 1, root(ch, 2) if ch[0] in 'DGA' else 'D2', 0.35)
    pad(sc, 'strings', 27, 2, 'D', [2, 3, 4, 4], 0.4)
    pad(sc, 'choir', 27, 2, 'D', [4, 4, 5], 0.3)
    sc.raw(timp_roll(73.4, 60 / 80 * 6, 0.1, 0.55), 27, 2)
    render('hall', sc)


# ====================================================================== 3. The Lantern Line (a train that runs on words)
JOURNEY = [('D5', 3), ('B4', 2), ('C#5', 1), ('D5', 2), ('E5', 1), ('F#5', 3), ('G5', 2), ('F#5', 1), ('E5', 2), ('D5', 1), ('E5', 6),
           ('C5', 3), ('A4', 2), ('B4', 1), ('C5', 2), ('D5', 1), ('E5', 3), ('D5', 2), ('C5', 1), ('B4', 2), ('A4', 1), ('G4', 6)]
JOURNEY_CH = ['G', 'D', 'C', 'A', 'Am', 'C', 'D', 'G']


def wheels(sc, bar, ch, vel=0.4):
    r = CH[ch].split(); pat = [r[0] + '3', r[2] + '3', r[0] + '4', r[2] + '3', r[1] + '3', r[2] + '3']
    for k, nm in enumerate(pat):
        sc.note('pizz', bar, 1 + k, 1, nm, vel * (1.0 if k in (0, 3) else 0.7), 0.2 if k % 2 else -0.2)


def journey():
    sc = Score(204, 6, 28)       # counted in eighth notes, two big beats a bar
    for b in (1, 2):
        wheels(sc, b, 'G', 0.45); sc.note('cello', b, 1, 6, 'G2', 0.4)
    sc.raw(chime_wind(4, 0.3), 1)
    for half, (inst, start, vel) in enumerate([('clarinet', 3, 0.6), ('strings', 11, 0.55), ('celesta', 19, 0.5)]):
        line = JOURNEY if half < 2 else up(JOURNEY)
        sc.line(inst, start, 1, line, vel, -0.15, 1.0, **({'attack': 0.05} if inst == 'strings' else {}))
        if half == 0: sc.line('flute', start, 1, up(JOURNEY), 0.22, 0.3, 0.5)
        if half == 1: sc.line('glock', start, 1, up(JOURNEY), 0.3, 0.4, 0.5)
        if half == 2: sc.line('flute', start, 1, JOURNEY, 0.3, 0.3, 0.6)
        for i, ch in enumerate(JOURNEY_CH):
            b = start + i
            wheels(sc, b, ch, 0.42 if half != 1 else 0.5)
            sc.note('cello', b, 1, 6, root(ch, 2), 0.42)
            if half == 1:
                pad(sc, 'horn', b, 1, ch, [3, 4, 4], 0.32, gain=0.7)
            else:
                pad(sc, 'strings', b, 1, ch, [3, 4, 4], 0.2, gain=0.7)
    for b in (27, 28):
        wheels(sc, b, 'G', 0.4); sc.note('cello', b, 1, 6, 'G2', 0.35)
    sc.raw(chime_wind(4, 0.25, 2093), 27)
    render('journey', sc, wet=0.26, room=2.2)


# ====================================================================== 4. Mystery (midnight doors, black ink, things not yet understood)
def mystery():
    sc = Score(60, 4, 16)
    plan = [('Emadd9', 4), ('Cmaj7', 4), ('Amadd9', 4), ('Fmaj7', 2), ('B7', 2)]
    b = 1
    for ch, nb in plan:
        pad(sc, 'strings', b, nb, ch, [3, 3, 4, 4], 0.22, gain=0.9, attack=1.2, release=1.5)
        sc.note('cello', b, 1, nb * 4, 'E2' if ch != 'B7' else 'B1', 0.4, attack=1.0)
        b += nb
    motif = [('B4', 1), ('E5', 1), ('G5', 1.5), ('F#5', 0.5), ('D#5', 3), (None, 1)]
    motif2 = [('C5', 1), ('E5', 1), ('B5', 1.5), ('A5', 0.5), ('F#5', 3), (None, 1)]
    sc.line('celesta', 3, 1, motif, 0.5, 0.25)
    sc.line('celesta', 7, 1, motif2, 0.5, 0.25)
    sc.line('clarinet', 9, 1, [('A3', 2), ('B3', 2), ('C4', 3), ('B3', 1), ('A3', 4), ('G#3', 4)], 0.45, -0.25)
    sc.line('celesta', 13, 1, [('F5', 1), ('A5', 1), ('E6', 2), ('D#6', 2), ('B5', 2)], 0.45, 0.3)
    pad(sc, 'choir', 9, 6, 'Amadd9', [4, 5, 5], 0.14, gain=0.7, attack=2.0, release=2.0)
    for bar in (1, 5, 9, 13):
        sc.note('timpani', bar, 1, 1, 'E2', 0.25)
        sc.note('harp', bar, 3, 1, 'E2', 0.5); sc.note('harp', bar, 3.5, 1, 'B2', 0.4)
    sc.raw(chime_wind(14, 0.18, 1319), 2)
    sc.raw(cymbal_swell(4, 0.3), 12)
    render('mystery', sc, wet=0.4, room=3.6, bright=3800)


# ====================================================================== 5. Maple Street (home, before Wren knows anything)
HOME_A = [('C5', 1), ('F5', 1.5), ('G5', 0.5), ('A5', 2), ('G5', 1), ('F5', 1), ('D5', 1), ('C5', 1), ('C5', 3),
          ('Bb4', 1), ('D5', 1.5), ('E5', 0.5), ('F5', 2), ('A5', 1), ('G5', 1), ('F5', 1), ('E5', 1), ('F5', 3)]
HOME_ACH = ['F', 'F', 'Bb', 'C', 'C7', 'F', 'C', 'F']
HOME_B = [('A5', 1), ('C6', 1), ('A5', 1), ('G5', 2), ('E5', 1), ('F5', 1), ('A5', 1), ('G5', 1), ('D5', 3),
          ('Bb4', 1), ('D5', 1), ('F5', 1), ('A5', 1.5), ('G5', 0.5), ('F5', 1), ('E5', 1), ('G5', 1), ('E5', 1), ('F5', 3)]
HOME_BCH = ['F', 'C', 'Dm', 'Bb', 'Bb', 'F', 'C7', 'F']


def home():
    sc = Score(92, 3, 28)
    for b in (1, 2):
        arp(sc, 'harp', b, 'F', [3, 4, 4, 5, 4, 4], 0.5, 0.45, 0.1)
    sc.line('clarinet', 3, 1, HOME_A, 0.55, -0.15)
    for i, ch in enumerate(HOME_ACH):
        waltz(sc, 3 + i, ch, 0.4)
        pad(sc, 'strings', 3 + i, 1, ch, [3, 4, 4], 0.18, gain=0.8)
    sc.line('celesta', 11, 1, HOME_B, 0.55, 0.2)
    sc.line('flute', 11, 1, HOME_B, 0.3, -0.25, 0.7)
    for i, ch in enumerate(HOME_BCH):
        waltz(sc, 11 + i, ch, 0.4)
        pad(sc, 'strings', 11 + i, 1, ch, [3, 4, 4], 0.2, gain=0.8)
    sc.line('strings', 19, 1, HOME_A, 0.5, -0.1, 1.0, attack=0.12)
    sc.line('celesta', 19, 1, up(HOME_A), 0.25, 0.35, 0.4)
    for i, ch in enumerate(HOME_ACH):
        b = 19 + i
        arp(sc, 'harp', b, ch, [3, 4, 4, 5, 4, 4], 0.5, 0.38, 0.25, 0.8)
        sc.note('cello', b, 1, 3, root(ch, 2), 0.45)
        sc.note('horn', b, 1, 3, notes(ch, [4, 4, 4])[1], 0.3, -0.4, 0.6)
    for b in (27, 28):
        arp(sc, 'harp', b, 'F', [3, 4, 4, 5, 4, 4], 0.5, 0.35, 0.1)
        pad(sc, 'strings', b, 1, 'F', [3, 4, 4], 0.18)
    render('home', sc, wet=0.28, room=2.4)


# ====================================================================== 6. The Book Golem (a spell battle)
# G minor, driving: a cello ostinato in eighths, string stabs, a horn call, then a trumpet fanfare.
BAT_CH = ['Gm', 'Gm', 'Eb', 'D', 'Gm', 'Gm', 'Eb', 'D', 'Cm', 'Gm', 'Eb', 'D', 'Gm', 'Bb', 'F', 'Gm', 'Eb', 'F', 'Gm', 'D', 'Eb', 'F', 'D7', 'D7']
BAT_HORN = [('G4', 2), ('A4', 1), ('Bb4', 1), ('D5', 3), ('C5', 1), ('Bb4', 1), ('A4', 1), ('G4', 1), ('F#4', 1), ('G4', 4),
            ('G4', 2), ('A4', 1), ('Bb4', 1), ('Eb5', 3), ('D5', 1), ('C5', 1.5), ('Bb4', 0.5), ('A4', 2), ('D5', 4)]
BAT_FAN = [('D5', 0.5), ('D5', 0.5), ('G5', 1), ('F5', 1), ('D5', 1), ('Bb4', 2), ('C5', 1), ('D5', 1), ('C5', 0.5), ('Bb4', 0.5), ('A4', 1), ('C5', 2), ('F5', 2),
           ('D5', 0.5), ('D5', 0.5), ('G5', 1), ('Bb5', 1), ('A5', 1), ('G5', 2), ('F5', 1), ('Eb5', 1), ('D5', 2), ('C5', 1), ('A4', 1), ('D5', 4)]


def battle():
    sc = Score(132, 4, 24)
    for i, ch in enumerate(BAT_CH):
        b = 1 + i; r = root(ch, 2); fifth = notes(ch, [2, 3, 3])[2]
        for k, m in enumerate([r, r, fifth, r, notes(ch, [2, 3])[1], r, fifth, r]):
            sc.note('cello', b, 1 + k * 0.5, 0.45, m, 0.62 if k % 2 == 0 else 0.45, -0.15, attack=0.02, release=0.12)
        for beat in (1, 2.5, 4):
            sc.chord('strings', b, beat, 0.5, notes(ch, [4, 4, 5]), 0.42, 0.2, 0.9, attack=0.02, release=0.18)
        sc.note('timpani', b, 1, 1, r, 0.55); sc.note('timpani', b, 3, 1, r, 0.4)
        if i % 4 == 3: [sc.note('timpani', b, 4 + k * 0.25, 0.25, root(ch, 2), 0.35 + k * 0.1) for k in range(4)]
    sc.line('horn', 5, 1, BAT_HORN, 0.62, -0.3, 1.0)
    sc.line('horn', 5, 1, up(BAT_HORN, -12), 0.4, 0.3, 0.6)
    sc.line('trumpet', 13, 1, BAT_FAN, 0.55, 0.15, 0.9)
    sc.line('strings', 13, 1, up(BAT_FAN, 12), 0.3, -0.2, 0.6, attack=0.05)
    for b in (13, 17, 21):
        pad(sc, 'choir', b, 4, BAT_CH[b - 1], [4, 4, 5], 0.16, gain=0.7, attack=0.6, release=1.0)
    for b in (1, 9, 17):
        sc.raw(cymbal_swell(3.5, 0.35), b + 2)
    sc.raw(timp_roll(73.4, 1.8, 0.2, 0.9), 24, 1)
    render('battle', sc, wet=0.26, room=2.2, bright=5600)


# ====================================================================== 7. Quillball (a winter match)
# D major, bright and quick: pizzicato bass, off-beat string chops, a trumpet tune, a flute answer, glockenspiel snow.
MAT_A = ['D', 'D', 'G', 'A', 'D', 'G', 'A', 'D']
MAT_B = ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A']
MAT_CH = MAT_A + MAT_B + MAT_A
MAT_TUNE = [('A4', 1), ('D5', 1), ('F#5', 1), ('A5', 1), ('G5', 1.5), ('F#5', 0.5), ('E5', 2),
            ('E5', 1), ('G5', 1), ('B5', 1), ('A5', 1), ('G5', 1), ('F#5', 1), ('E5', 2),
            ('A4', 1), ('D5', 1), ('F#5', 1), ('A5', 1), ('B5', 1.5), ('A5', 0.5), ('G5', 1), ('E5', 1),
            ('F#5', 1), ('E5', 1), ('D5', 1), ('E5', 1), ('D5', 4)]
MAT_ANS = [('F#5', 2), ('D5', 1), ('B4', 1), ('G5', 2), ('D5', 2), ('F#5', 1), ('A5', 1), ('F#5', 1), ('D5', 1), ('E5', 3), ('C#5', 1),
           ('F#5', 2), ('D5', 1), ('B4', 1), ('G5', 1), ('A5', 1), ('B5', 2), ('G5', 1), ('E5', 1), ('B4', 1), ('G5', 1), ('A5', 4)]


def match():
    sc = Score(144, 4, 24)
    for i, ch in enumerate(MAT_CH):
        b = 1 + i
        sc.note('pizz', b, 1, 1, root(ch, 2), 0.7, -0.2); sc.note('pizz', b, 3, 1, notes(ch, [2, 2, 2])[2], 0.6, -0.2)
        for beat in (1.5, 2.5, 3.5, 4.5):
            sc.chord('strings', b, beat, 0.4, notes(ch, [4, 4, 4]), 0.34, 0.15, 0.8, attack=0.01, release=0.1)
        sc.note('timpani', b, 1, 1, root(ch, 2), 0.38 if i % 2 == 0 else 0.25)
        if i < 8 or i >= 16:
            sc.note('glock', b, 1 + (i % 4) * 0.5, 0.5, notes(ch, [6, 6, 6])[i % 3], 0.22, 0.4)
    sc.line('trumpet', 1, 1, MAT_TUNE, 0.55, 0.1, 0.85)
    sc.line('flute', 9, 1, up(MAT_ANS, 0), 0.5, -0.15, 0.8)
    sc.line('clarinet', 9, 1, up(MAT_ANS, -12), 0.3, 0.2, 0.5)
    sc.line('trumpet', 17, 1, MAT_TUNE, 0.6, 0.1, 0.9)
    sc.line('horn', 17, 1, up(MAT_TUNE, -12), 0.4, -0.25, 0.6)
    sc.line('strings', 17, 1, up(MAT_TUNE, 12), 0.22, -0.1, 0.45, attack=0.04)
    for b in (8, 16):
        sc.raw(cymbal_swell(1.6, 0.3), b, 3)
    sc.raw(timp_roll(73.4, 1.6, 0.2, 0.8), 24, 1)
    render('match', sc, wet=0.24, room=2.0, bright=6200)


# ====================================================================== 8. The Midnight Forest (a night walk under the trees)
# E minor, slow 3/4: harp ripples like water, a lonely flute, low strings breathing underneath, an owl-ish clarinet.
FOR_CH = ['Em', 'Em', 'C', 'C', 'Am', 'Am', 'B7', 'B7', 'Em', 'Em', 'C', 'Cmaj7', 'Am', 'Emadd9', 'B7', 'Em',
          'Em', 'C', 'Am', 'B7', 'Em', 'C', 'B7', 'Em']
FOR_FL = [('B4', 2), ('E5', 1), ('G5', 2), ('F#5', 1), ('E5', 2), ('D5', 1), ('E5', 3), ('C5', 2), ('E5', 1), ('A5', 2), ('G5', 1), ('F#5', 3), ('D#5', 3),
          ('B4', 2), ('E5', 1), ('B5', 2), ('A5', 1), ('G5', 1.5), ('F#5', 0.5), ('E5', 1), ('E5', 3), ('C5', 1), ('E5', 1), ('G5', 1), ('F#5', 2), ('A4', 1), ('B4', 3), (None, 3)]


def forest():
    sc = Score(66, 3, 24)
    for i, ch in enumerate(FOR_CH):
        b = 1 + i
        arp(sc, 'harp', b, ch, [3, 3, 4, 4, 4, 5], 0.5, 0.32 if i % 2 == 0 else 0.26, 0.2, 0.8)
        sc.note('cello', b, 1, 3, root(ch, 2), 0.32, -0.2, attack=0.6)
        pad(sc, 'strings', b, 1, ch, [3, 4, 4], 0.14, gain=0.7, attack=0.9, release=1.2)
    sc.line('flute', 3, 1, FOR_FL, 0.42, -0.1, 0.85)
    sc.line('clarinet', 17, 1, [('E4', 3), ('G4', 2), ('F#4', 1), ('E4', 3), ('D#4', 3), ('E4', 3), ('C4', 3), ('B3', 6)], 0.32, 0.3, 0.7)
    sc.line('celesta', 19, 1, [('E6', 1), ('B5', 1), ('G5', 1), ('F#5', 3), ('E6', 1), ('C6', 1), ('A5', 1), ('B5', 3)], 0.22, 0.35, 0.6)
    pad(sc, 'choir', 17, 8, 'Emadd9', [4, 4, 5], 0.09, gain=0.6, attack=3.0, release=3.0)
    for b in (1, 9, 17):
        sc.raw(chime_wind(8, 0.1, 1568), b)
    render('forest', sc, wet=0.45, room=3.8, bright=3600)


# ====================================================================== 9. Rosalind (the glimmerfox's memory)
# A major, a slow tender waltz: celesta alone, then strings and a soft choir carry it home.
MEM_A = [('E5', 1), ('A5', 1), ('C#6', 1), ('B5', 2), ('A5', 1), ('F#5', 1), ('A5', 1), ('C#6', 1), ('E5', 3),
         ('D5', 1), ('F#5', 1), ('A5', 1), ('G#5', 2), ('F#5', 1), ('E5', 1), ('B5', 1), ('G#5', 1), ('A5', 3)]
MEM_CH = ['A', 'F#m', 'D', 'E', 'D', 'E', 'E7', 'A']


def memory():
    sc = Score(70, 3, 26)
    for b in (1, 2):
        arp(sc, 'harp', b, 'A', [3, 4, 4, 5, 4, 4], 0.5, 0.36, 0.1)
    sc.line('celesta', 3, 1, MEM_A, 0.5, 0.15)
    for i, ch in enumerate(MEM_CH):
        waltz(sc, 3 + i, ch, 0.32)
        pad(sc, 'strings', 3 + i, 1, ch, [3, 4, 4], 0.14, gain=0.7, attack=0.6)
    sc.line('strings', 11, 1, MEM_A, 0.42, -0.1, 0.9, attack=0.25)
    sc.line('celesta', 11, 1, up(MEM_A), 0.2, 0.35, 0.4)
    for i, ch in enumerate(MEM_CH):
        b = 11 + i
        arp(sc, 'harp', b, ch, [3, 4, 4, 5, 4, 4], 0.5, 0.3, 0.25, 0.8)
        sc.note('cello', b, 1, 3, root(ch, 2), 0.4)
    pad(sc, 'choir', 11, 8, 'A', [4, 4, 5], 0.12, gain=0.65, attack=2.0, release=2.5)
    sc.line('flute', 19, 1, [('C#6', 2), ('B5', 1), ('A5', 2), ('F#5', 1), ('E5', 3), ('D5', 1), ('C#5', 1), ('B4', 1), ('A4', 6)], 0.35, -0.2, 0.7)
    for i, ch in enumerate(['A', 'D', 'E', 'A']):
        pad(sc, 'strings', 19 + i * 2, 2, ch, [3, 4, 4, 5], 0.18, gain=0.8, attack=0.8)
    sc.raw(chime_wind(6, 0.12, 1760), 24)
    render('memory', sc, wet=0.36, room=3.0, bright=4600)



# ====================================================================== 10. The Unspeller (the finale)
# C minor, 4/4, slow and heavy: a low hammering string ostinato, a falling semitone motif in the horns that
# sounds like something being crossed out, a whispering choir. The last 4 bars lift into C major: courage.
UN_CH = ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Db', 'Ab', 'G7', 'Fm', 'Cm', 'Db', 'G', 'Fm', 'Ab', 'G', 'G7', 'Ab', 'Bb', 'C', 'C']
UN_MOTIF = [('C4', 2), ('B3', 2), ('Eb4', 1.5), ('D4', 0.5), ('Db4', 4), ('G3', 2), ('Ab3', 2), ('G3', 4),
            ('C4', 2), ('B3', 2), ('F4', 1.5), ('Eb4', 0.5), ('Db4', 4), ('C4', 2), ('B3', 2), ('G3', 4)]
UN_HOPE = [('G4', 2), ('C5', 2), ('Eb5', 2), ('D5', 2), ('F5', 2), ('E5', 2), ('G5', 4), ('E5', 2), ('C5', 6)]


def unspeller():
    sc = Score(76, 4, 20)
    for i, ch in enumerate(UN_CH):
        b = 1 + i; r = root(ch, 2)
        if i < 16:
            for k in range(8):
                sc.note('cello', b, 1 + k * 0.5, 0.42, r if k % 4 else root(ch, 1), 0.55 if k % 4 == 0 else 0.38, -0.15, attack=0.02, release=0.1)
            sc.chord('strings', b, 1, 4, notes(ch, [3, 4, 4]), 0.3, 0.2, 0.8, attack=0.4, release=0.6)
            sc.note('timpani', b, 1, 1, r, 0.5)
        else:
            sc.chord('strings', b, 1, 4, notes(ch, [3, 4, 5]), 0.4, 0.1, 1.0, attack=0.5, release=1.0)
            arp(sc, 'harp', b, ch, [3, 4, 4, 5], 0.5, 0.42, 0.25)
    sc.line('horn', 1, 1, UN_MOTIF, 0.55, -0.3, 1.0)
    sc.line('horn', 9, 1, up(UN_MOTIF, -12), 0.4, 0.3, 0.7)
    for b in (5, 9, 13):
        pad(sc, 'choir', b, 4, UN_CH[b - 1], [3, 4, 4], 0.18, gain=0.7, attack=1.0, release=1.2)
    sc.line('trumpet', 17, 1, UN_HOPE, 0.55, 0.1, 0.9)
    pad(sc, 'choir', 17, 4, 'C', [4, 4, 5], 0.22, gain=0.8, attack=1.2, release=2.0)
    for b in (1, 13):
        sc.raw(cymbal_swell(4.5, 0.3), b + 3)
    sc.raw(timp_roll(65.4, 2.4, 0.2, 0.9), 16, 1)
    render('unspeller', sc, wet=0.32, room=2.6, bright=4800)


# ====================================================================== 11. Farewell (the end of Book One)
# D major, 3/4, unhurried: a solo celesta, then strings and a warm horn take the same tune, then a quiet coda.
FARE_CH = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em', 'A', 'G', 'D', 'Em', 'A', 'D', 'G', 'A', 'D']
FARE_A = [('F#5', 2), ('E5', 1), ('D5', 2), ('A4', 1), ('B4', 1.5), ('C#5', 0.5), ('D5', 1), ('A4', 3),
          ('F#5', 2), ('G5', 1), ('A5', 2), ('F#5', 1), ('G5', 1), ('F#5', 1), ('E5', 1), ('E5', 3),
          ('D5', 2), ('E5', 1), ('F#5', 2), ('D5', 1), ('G5', 1.5), ('F#5', 0.5), ('E5', 1), ('C#5', 3),
          ('D5', 1), ('F#5', 1), ('A5', 1), ('G5', 2), ('E5', 1), ('F#5', 1), ('E5', 1), ('C#5', 1), ('D5', 3)]


def farewell():
    sc = Score(76, 3, 32)
    for rep in (0, 1):
        for i, ch in enumerate(FARE_CH):
            b = 1 + rep * 16 + i
            waltz(sc, b, ch, 0.42 + rep * 0.1, gain=0.8)
            if rep: pad(sc, 'strings', b, 1, ch, [3, 4, 4], 0.3, 0.1, 0.8, attack=0.4, release=0.8)
    sc.line('celesta', 1, 1, FARE_A, 0.5, 0.15, 1.0)
    sc.line('strings', 17, 1, FARE_A, 0.42, -0.1, 0.9, attack=0.12)
    sc.line('horn', 17, 1, up(FARE_A, -12), 0.3, 0.25, 0.55)
    for b in (25, 29):
        pad(sc, 'choir', b, 4, FARE_CH[(b - 1) % 16], [4, 4, 5], 0.14, gain=0.6, attack=1.0, release=1.6)
    sc.raw(chime_wind(4.0, 0.25), 32)
    render('farewell', sc, wet=0.3, room=2.4, bright=5200)


# ====================================================================== 12. Maple Street (Wren at home: modern and sunny)
# C major, 4/4 at 112: a light pop groove (kick, snare/clap backbeat, sixteenth shaker), electric-piano chords,
# a plucked-guitar riff, a round synth bass and a bright, whistly lead. Dry, like a bedroom, not a cathedral.
MAP_A = ['C', 'G', 'Am', 'F']
MAP_B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C']
MAP_MEL_A = [(None, 1), ('E5', 0.5), ('G5', 0.5), ('A5', 1), ('G5', 0.5), ('E5', 0.5),
             ('D5', 1.5), ('E5', 0.5), ('D5', 1), ('B4', 1),
             ('C5', 0.5), ('E5', 0.5), ('A5', 1), ('G5', 0.5), ('E5', 1), ('C5', 0.5),
             ('D5', 0.5), ('C5', 0.5), ('A4', 1), (None, 2),
             (None, 1), ('E5', 0.5), ('G5', 0.5), ('A5', 1), ('C6', 0.5), ('B5', 0.5),
             ('G5', 1.5), ('A5', 0.5), ('G5', 1), ('D5', 1),
             ('E5', 0.5), ('G5', 0.5), ('C6', 1), ('B5', 0.5), ('A5', 1), ('G5', 0.5),
             ('F5', 1), ('E5', 0.5), ('D5', 0.5), ('C5', 2)]
MAP_MEL_B = [('A5', 1.5), ('G5', 0.5), ('F5', 1), ('A5', 1), ('B5', 1.5), ('A5', 0.5), ('G5', 2),
             ('G5', 1.5), ('E5', 0.5), ('B4', 1), ('E5', 1), ('C5', 3), (None, 1),
             ('A5', 1.5), ('G5', 0.5), ('F5', 1), ('C6', 1), ('B5', 1), ('D6', 1), ('C6', 0.5), ('B5', 0.5), ('G5', 1),
             ('C6', 4), (None, 4)]
GUIT = [0, 2, 1, 2, 0, 2, 1, 2]   # which chord tone, eighth by eighth


def groove(sc, bar, full=True, fill=False):
    for b in (1, 3): sc.note('kick', bar, b, 1, 'C2', 0.85)
    if full: sc.note('kick', bar, 3.5, 1, 'C2', 0.55)
    for b in (2, 4):
        sc.note('snare', bar, b, 1, 'C3', 0.45 if full else 0.3, 0.05)
        if full: sc.note('clap', bar, b, 1, 'C3', 0.4, -0.1)
    for k in range(8):
        sc.note('hat', bar, 1 + k * 0.5, 0.25 if k != 7 else 0.5, 'C6', 0.32 if k % 2 else 0.22, 0.25)
    if full:
        for k in range(16): sc.note('shaker', bar, 1 + k * 0.25, 0.25, 'C6', 0.22 if k % 2 else 0.12, -0.35)
    if fill:
        for k, b in enumerate((3, 3.5, 4, 4.25, 4.5, 4.75)): sc.note('snare', bar, b, 0.25, 'C3', 0.22 + k * 0.06, 0.05)


def keys(sc, bar, ch):
    # electric piano: an off-beat "push" voicing, very light
    v = notes(ch, [4, 4, 4]) + [root(ch, 5)]
    for b, l, vel in ((1, 1.4, 0.38), (2.5, 0.9, 0.3), (4, 0.9, 0.3)):
        sc.chord('epiano', bar, b, l, v, vel, 0.0, 1.0, 0.5)


def riff(sc, bar, ch, vel=0.45):
    tones = notes(ch, [3, 4, 4])
    for k, i in enumerate(GUIT): sc.note('pluck', bar, 1 + k * 0.5, 0.45, tones[i], vel * (1.0 if k % 2 == 0 else 0.75), -0.4)


def bassline(sc, bar, ch, vel=0.6):
    r = root(ch, 2); fifth = notes(ch, [2, 2, 2])[2]
    for b, l, n in ((1, 1.5, r), (2.5, 0.5, r), (3, 1, fifth), (4, 0.5, r), (4.5, 0.5, notes(ch, [2, 3, 2])[1])):
        sc.note('bass', bar, b, l, n, vel)


def maple():
    sc = Score(112, 4, 32)
    # intro: e-piano and guitar, light groove
    for i, ch in enumerate(MAP_A):
        b = 1 + i; keys(sc, b, ch); riff(sc, b, ch, 0.35); groove(sc, b, full=False, fill=(i == 3))
    # verse x2 with the lead melody
    for rep in (0, 1):
        for i, ch in enumerate(MAP_A * 2):
            b = 5 + rep * 8 + i
            keys(sc, b, ch); riff(sc, b, ch); bassline(sc, b, ch); groove(sc, b, full=True, fill=(i == 7))
        sc.line('lead', 5 + rep * 8, 1, MAP_MEL_A, 0.42 if rep == 0 else 0.48, 0.15, 1.0)
        if rep: sc.line('glock', 13, 1, up(MAP_MEL_A, 12), 0.13, 0.35, 0.9)
    # bridge: lifts, claps everywhere, strings pad underneath for a little warmth
    for i, ch in enumerate(MAP_B):
        b = 21 + i
        keys(sc, b, ch); riff(sc, b, ch, 0.4); bassline(sc, b, ch, 0.62); groove(sc, b, full=True, fill=(i == 7))
        pad(sc, 'strings', b, 1, ch, [3, 4, 4], 0.12, gain=0.7)
    sc.line('lead', 21, 1, MAP_MEL_B, 0.5, 0.15, 1.0)
    # turnaround back to the top (the loop restarts at the intro)
    for i, ch in enumerate(MAP_A):
        b = 29 + i; keys(sc, b, ch); riff(sc, b, ch, 0.4); bassline(sc, b, ch, 0.5); groove(sc, b, full=(i < 3), fill=(i == 3))
    render('maple', sc, wet=0.12, room=1.1, bright=7000)


# ====================================================================== 13. Porch Light (evenings at home: modern, relaxed)
# F major, 4/4 at 92: maple's little sister for suppertime and the town library after dark. Rim-light drums, warm
# electric piano, round bass and a sleepy guitar tune. Same kit as maple, so the two sit next to each other.
POR_A = ['F', 'Dm', 'Bb', 'C']
POR_B = ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'F']
POR_MEL_A = [('A4', 1.5), ('C5', 0.5), ('F5', 1), ('C5', 1), ('D5', 1.5), ('C5', 0.5), ('A4', 2),
             ('D5', 1), ('F5', 0.5), ('D5', 0.5), ('Bb4', 1), ('D5', 1), ('C5', 3), (None, 1),
             ('A4', 1.5), ('C5', 0.5), ('F5', 1), ('G5', 1), ('F5', 1.5), ('D5', 0.5), ('A4', 2),
             ('Bb4', 1), ('D5', 1), ('F5', 1), ('D5', 1), ('E5', 1), ('D5', 1), ('C5', 2)]
POR_MEL_B = [('D5', 1.5), ('F5', 0.5), ('Bb5', 1), ('F5', 1), ('G5', 1.5), ('E5', 0.5), ('C5', 2),
             ('C5', 1), ('E5', 1), ('A5', 1), ('G5', 1), ('F5', 3), (None, 1),
             ('D5', 1.5), ('F5', 0.5), ('Bb5', 1), ('A5', 1), ('G5', 1), ('E5', 1), ('G5', 1), ('C5', 1),
             ('F5', 4), (None, 4)]


def lazy(sc, bar, fill=False):
    sc.note('kick', bar, 1, 1, 'C2', 0.6); sc.note('kick', bar, 2.75, 1, 'C2', 0.35); sc.note('kick', bar, 3, 1, 'C2', 0.45)
    for b in (2, 4): sc.note('snare', bar, b, 1, 'C3', 0.24, 0.05)
    for k in range(8): sc.note('hat', bar, 1 + k * 0.5 + (0.06 if k % 2 else 0), 0.25, 'C6', 0.2 if k % 2 == 0 else 0.13, 0.25)
    if fill:
        for k, b in enumerate((4.5, 4.75)): sc.note('snare', bar, b, 0.25, 'C3', 0.16 + k * 0.05, 0.05)


def porch():
    sc = Score(92, 4, 28)
    def bed(b, ch, drums=True, low=True, fill=False):
        sc.chord('epiano', b, 1, 2.4, notes(ch, [3, 4, 4]) + [root(ch, 5)], 0.34, 0.0, 1.0, 0.5)
        sc.chord('epiano', b, 3.5, 1.3, notes(ch, [4, 4, 4]), 0.24, 0.0, 1.0, 0.5)
        riff(sc, b, ch, 0.26)
        if low: bassline(sc, b, ch, 0.46)
        if drums: lazy(sc, b, fill)
    for i, ch in enumerate(POR_A): bed(1 + i, ch, drums=i > 1, low=i > 1)
    for i, ch in enumerate(POR_A * 2): bed(5 + i, ch, fill=i == 7)
    sc.line('pluck', 5, 1, POR_MEL_A, 0.6, 0.2, 1.0)
    for i, ch in enumerate(POR_B):
        bed(13 + i, ch, fill=i == 7); pad(sc, 'strings', 13 + i, 1, ch, [3, 4, 4], 0.1, gain=0.6)
    sc.line('lead', 13, 1, POR_MEL_B, 0.3, 0.12, 1.0)
    for i, ch in enumerate(POR_A * 2): bed(21 + i, ch, fill=i == 7)
    sc.line('pluck', 21, 1, POR_MEL_A, 0.55, 0.2, 1.0); sc.line('glock', 21, 1, up(POR_MEL_A, 12), 0.08, 0.35, 0.9)
    render('porch', sc, wet=0.16, room=1.2, bright=6000)


TRACKS = dict(theme=theme, hall=hall, journey=journey, mystery=mystery, home=home, battle=battle, match=match, forest=forest, memory=memory, unspeller=unspeller, farewell=farewell, maple=maple, porch=porch)
if __name__ == '__main__':
    for name in (sys.argv[1:] or TRACKS):
        TRACKS[name]()
