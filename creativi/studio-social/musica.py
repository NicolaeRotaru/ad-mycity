# Base musicale originale per reel e storie, scritta da programma: nessun brano di altri, nessun diritto da pagare.
# Uso: python3 musica.py <uscita.wav> <durata_s> <umore> [seme] [tagli_s separati da virgola]
# Umori: caldo · natalizio · energico · calmo · ironico. Sui tagli di scena mette un fruscio leggero.
import numpy as np, wave, sys

out_path = sys.argv[1]
T = float(sys.argv[2]) if len(sys.argv) > 2 else 15.0
UMORE = sys.argv[3] if len(sys.argv) > 3 else 'caldo'
SEME = int(sys.argv[4]) if len(sys.argv) > 4 else 7
TAGLI = [float(x) for x in sys.argv[5].split(',') if x] if len(sys.argv) > 5 and sys.argv[5] else []

SR = 44100
n = int(SR * T); out = np.zeros(n)
rng = np.random.default_rng(SEME)
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, start, buf=None):
    b = out if buf is None else buf
    i = int(start * SR); j = min(n, i + len(sig))
    if 0 <= i < n: b[i:j] += sig[: j - i]
def tt(d): return np.arange(int(d * SR)) / SR
def ep(f, d, v):  # piano elettrico
    t = tt(d); env = np.exp(-t * 1.6) * np.minimum(1, t / 0.008)
    s = np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t)*np.exp(-t*4) + .12*np.sin(2*np.pi*3*f*t)*np.exp(-t*7)
    return v * env * s * (1 + .08*np.sin(2*np.pi*4.5*t))
def pad(f, d, v):  # tappeto morbido
    t = tt(d); env = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.8)
    s = sum(np.sin(2*np.pi*f*(1 + dt)*t) for dt in (-0.003, 0, 0.004)) / 3
    return v * env * s
def campana(f, d, v):  # glockenspiel
    t = tt(d); env = np.exp(-t * 3.2) * np.minimum(1, t / 0.002)
    return v * env * (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*6) + .2*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*9))
def pizz(f, d, v):  # pizzicato / pluck
    t = tt(d); env = np.exp(-t * 9) * np.minimum(1, t / 0.003)
    return v * env * (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*2*f*t)*np.exp(-t*14))
def synth(f, d, v):  # pluck elettronico, un filo distorto
    t = tt(d); env = np.exp(-t * 5) * np.minimum(1, t / 0.004)
    return v * env * np.tanh(2.2 * (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*1.005*t)))
def basso(f, d, v):
    t = tt(d); env = np.exp(-t * 3) * np.minimum(1, t / 0.005)
    return v * np.tanh(1.6*np.sin(2*np.pi*f*t)) * env
def cassa(v):
    t = tt(.3); f = 45 + 80*np.exp(-t*30)
    return v * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*12)
def rumore(d, v, dec, hp=True):
    m = int(d * SR); s = rng.standard_normal(m)
    if hp: s = np.diff(s, prepend=0)
    return v * s * np.exp(-np.arange(m)/SR*dec)
def battito(v): return rumore(.18, v, 22) + v*0.4*np.sin(2*np.pi*190*tt(.18))*np.exp(-tt(.18)*40)
def fruscio(d, v):
    m = int(d*SR); s = rng.standard_normal(m); k = np.ones(24)/24; s = np.convolve(s, k, 'same')
    return v * s * np.sin(np.pi*np.arange(m)/m)**2

U = {
    'caldo':    dict(bpm=94,  acc=[[53,57,60,64],[57,60,64,67],[50,57,60,65],[46,53,57,62]], rad=[41,45,38,46], strum='ep'),
    'natalizio':dict(bpm=104, acc=[[48,52,55,60],[45,48,52,57],[41,45,48,53],[43,47,50,55]], rad=[36,33,41,43], strum='campana'),
    'energico': dict(bpm=120, acc=[[57,60,64,67],[53,57,60,65],[48,52,55,60],[55,59,62,67]], rad=[45,41,36,43], strum='synth'),
    'calmo':    dict(bpm=78,  acc=[[50,54,57,62],[47,50,54,59],[43,47,50,55],[45,49,52,57]], rad=[38,35,43,45], strum='pad'),
    'ironico':  dict(bpm=112, acc=[[50,53,57,62],[55,59,62,65],[48,52,55,60],[45,49,52,57]], rad=[38,43,36,45], strum='pizz'),
}
cfg = U.get(UMORE, U['caldo'])
B = 60 / cfg['bpm']
bars = int(np.ceil(T / (4*B))) + 1
for b in range(bars):
    c = cfg['acc'][b % 4]; r = cfg['rad'][b % 4]; t0 = b*4*B
    s = cfg['strum']
    if s == 'ep':
        for k, m in enumerate(c): add(ep(nota(m), 4*B+.6, .11), t0 + k*.012)
        add(ep(nota(c[-1]+12), 1.2, .05), t0 + 2.5*B)
    elif s == 'campana':
        for k, m in enumerate(c): add(pad(nota(m), 4*B+.4, .06), t0)
        for e in range(8): add(campana(nota(c[e % 4] + 12 + (12 if e in (3, 7) else 0)), 1.2, .09), t0 + e*B/2)
    elif s == 'synth':
        for e in range(8): add(synth(nota(c[(e*3) % 4] + 12), .35, .07), t0 + e*B/2)
        for k, m in enumerate(c[:3]): add(pad(nota(m), 4*B+.3, .045), t0)
    elif s == 'pad':
        for m in c: add(pad(nota(m), 4*B+.9, .09), t0)
        add(ep(nota(c[2]+12), 2.2, .045), t0 + 2*B)
    elif s == 'pizz':
        for e in range(8):
            if e in (1, 5) and rng.random() < .5: continue
            add(pizz(nota(c[e % 4] + 12), .4, .14), t0 + e*B/2)
        add(pizz(nota(c[0]+24), .3, .07), t0 + 3.75*B)
    # ritmo
    if UMORE == 'calmo':
        for bt, d in [(0, 3.5)]: add(basso(nota(r), d*B, .18), t0 + bt*B)
        for e in range(4): add(rumore(.05, .018, 60), t0 + (e+.5)*B)
    else:
        pattern = [(0, 1.4), (1.5, .45), (2, 1.4), (3.5, .45)] if UMORE != 'energico' else [(0,.45),(.5,.45),(1,.45),(1.5,.45),(2,.45),(2.5,.45),(3,.45),(3.5,.45)]
        for bt, d in pattern: add(basso(nota(r), d*B, .28 if UMORE != 'energico' else .22), t0 + bt*B)
        colpi = (0, 1, 2, 3) if UMORE == 'energico' else (0, 2, 2.75)
        for bt in colpi: add(cassa(.55), t0 + bt*B)
        if UMORE in ('energico', 'ironico', 'natalizio'):
            for bt in (1, 3): add(battito(.12 if UMORE != 'natalizio' else .06), t0 + bt*B)
        for e in range(8): add(rumore(.06, .05 if e % 2 else .025, 60), t0 + e*B/2)
for tg in TAGLI:
    add(fruscio(.55, .16), max(0, tg - .3))
fade = np.ones(n); fo = int(min(1.4, T/4)*SR); fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
fade[:int(.04*SR)] = np.linspace(0, 1, int(.04*SR))
out *= fade; out /= (np.max(np.abs(out)) or 1) * 1.12
st = np.stack([out, np.roll(out, 220) * .96], 1)
pcm = (st * 32767).astype('<i2')
with wave.open(out_path, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('musica', UMORE, round(T, 2), 's')
