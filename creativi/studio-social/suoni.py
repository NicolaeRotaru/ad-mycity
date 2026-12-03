# Effetti sonori originali per i reel, scritti da programma come musica.py: nessun suono di altri, nessun diritto.
# Perché (Gemini, 3/12/2026, sui reel di MyCity): «assenza totale di effetti sonori: il cervello percepisce il video
# come un montaggio sterile». Qui nascono i suoni che il reel nomina: campanella, carta, pane, brodo, saracinesca…
# Uso: python3 suoni.py [cartella]   → <cartella>/<nome>.wav (44,1 kHz mono), di default suoni/
import numpy as np, wave, sys, os

SR = 44100
rng = np.random.default_rng(11)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'suoni')
os.makedirs(OUT, exist_ok=True)

def tt(d): return np.arange(int(d * SR)) / SR
def rumore(d): return rng.standard_normal(int(d * SR))
def banda(x, lo, hi):
    """filtro passa-banda nel dominio delle frequenze (morbido ai bordi)"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))
def env(d, a=0.005, r=None, curva=6.0):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * (np.exp(-t * curva) if r is None else np.minimum(1, (d - t) / r))
def metti(buf, sig, t):
    i = int(t * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf): buf[i:j] += sig[: j - i]
def parziali(f0, rapporti, d, decadi, pesi):
    t = tt(d)
    return sum(w * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t * k) for r, k, w in zip(rapporti, decadi, pesi))
def scrivi(nome, x, picco=0.7):
    x = x / (np.max(np.abs(x)) + 1e-9) * picco
    with wave.open(os.path.join(OUT, nome + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())

# fruscio di passaggio sul taglio: rumore a banda LARGA che sale e ridiscende (a banda stretta sembrava un fischietto)
d = 0.45; t = tt(d); x = rumore(d); out = np.zeros_like(x)
for k in range(0, len(x), 512):
    c = 700 * (6 ** np.sin(np.pi * k / len(x))); seg = x[k:k + 2048]
    if len(seg) > 16: out[k:k + len(seg)] += banda(seg, c * 0.25, c * 3.5)[: len(seg)] * np.hanning(len(seg))
scrivi('fruscio', out * np.sin(np.pi * t / d) ** 1.5, 0.45)

# pop: la scritta che entra
d = 0.09; t = tt(d); f = 900 * np.exp(-t * 30) + 260
scrivi('pop', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * np.minimum(1, t / 0.002), 0.6)

# campanella della porta del negozio: campanellini di ottone su una molla. Ogni colpo ha il «tic» del metallo
# (rumore cortissimo) e le parziali della campana piccola (1 · 2,76 · 5,40 · 8,93); i colpi si fanno fitti e poi radi.
b = np.zeros(int(1.6 * SR)); tc = 0.0
for k in range(9):
    f0 = rng.uniform(3000, 3600); ld = 0.7
    colpo = parziali(f0, [1, 2.76, 5.40, 8.93], ld, [7, 10, 16, 24], [1, .55, .3, .15]) * np.minimum(1, tt(ld) / 0.0004)
    colpo[:int(0.004 * SR)] += banda(rumore(0.004), 4000, 12000) * 0.8
    metti(b, colpo * (0.95 ** k) * rng.uniform(0.6, 1), tc)
    tc += rng.uniform(0.035, 0.07) * (1 + k * 0.12)
scrivi('campanella', b)

# notifica del telefono: due note
b = np.zeros(int(0.7 * SR))
for tc, f0 in [(0, 1318.5), (0.11, 1975.5)]:
    metti(b, parziali(f0, [1, 2, 3], 0.55, [9, 14, 20], [1, .25, .08]) * np.minimum(1, tt(0.55) / 0.002), tc)
scrivi('notifica', b, 0.55)

# campanello di casa (din-don): due barre colpite dal martelletto (colpo + parziali inarmoniche, coda lunga)
b = np.zeros(int(2.0 * SR))
for tc, f0 in [(0, 784.0), (0.55, 622.3)]:
    ld = 1.4
    barra = parziali(f0, [1, 2.76, 5.40, 3.0], ld, [2.2, 4, 7, 3], [1, .45, .2, .25]) * np.minimum(1, tt(ld) / 0.0008)
    barra[:int(0.006 * SR)] += banda(rumore(0.006), 1500, 8000) * 0.6
    metti(b, barra, tc)
scrivi('campanello', b, 0.6)

# carta del pacchetto: tanti scricchiolii brevi di rumore acuto, a grappoli
d = 1.1; b = np.zeros(int(d * SR))
for _ in range(140):
    tc = rng.beta(2, 2) * (d - 0.03); ld = rng.uniform(0.002, 0.018)
    metti(b, banda(rumore(ld), 1800, 9000) * env(ld, 0.0005, curva=180) * rng.uniform(0.2, 1), tc)
scrivi('carta', b)

# coltello nel pane che scrocchia: crepitii della crosta + il passaggio della lama
d = 1.0; b = banda(rumore(d), 600, 3000) * 0.05 * np.sin(np.pi * tt(d) / d)
for _ in range(60):
    tc = rng.uniform(0.02, d - 0.05); ld = rng.uniform(0.004, 0.03)
    metti(b, banda(rumore(ld), 300, 5000) * env(ld, 0.0003, curva=120) * rng.uniform(0.3, 1), tc)
scrivi('pane', b)

# brodo che sobbolle: bollicine (toni brevi che salgono) sopra un fondo morbido
d = 2.6; b = banda(rumore(d), 80, 700) * 0.08
for _ in range(55):
    tc = rng.uniform(0, d - 0.05); ld = rng.uniform(0.012, 0.035); t = tt(ld)
    f = rng.uniform(350, 900) * (1 + 2.5 * t / ld)
    metti(b, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 90) * rng.uniform(0.2, 0.8), tc)
scrivi('brodo', b * np.minimum(1, tt(d) / 0.3) * np.minimum(1, (d - tt(d)) / 0.4), 0.55)

# saracinesca che si alza: lamelle metalliche che battono (sempre più rade) + rombo basso
d = 2.0; b = banda(rumore(d), 60, 400) * 0.25 * env(d, 0.1, r=0.5)
tc = 0.0; passo = 0.028
while tc < d - 0.1:
    ld = 0.06
    metti(b, (parziali(rng.uniform(1900, 2600), [1, 1.47, 2.09, 2.83], ld, [60, 70, 90, 110], [1, .7, .5, .3]) + banda(rumore(ld), 2000, 7000) * 0.4) * env(ld, 0.0005, curva=70) * rng.uniform(0.4, 0.9), tc)
    tc += passo; passo *= 1.035
scrivi('saracinesca', b)

# saracinesca che si chiude: discesa più veloce e colpo secco in fondo
b2 = np.zeros(int(1.6 * SR)); tc = 0.0; passo = 0.05
while tc < 1.0:
    ld = 0.05
    metti(b2, parziali(rng.uniform(1800, 2400), [1, 1.47, 2.09], ld, [70, 80, 100], [1, .6, .4]) * env(ld, 0.0005, curva=80) * 0.6, tc)
    tc += passo; passo = max(0.014, passo * 0.95)  # senza il minimo la somma non arriva mai a 1 s
colpo = (banda(rumore(0.5), 40, 300) * 1.2 + parziali(1500, [1, 1.47, 2.09, 2.83], 0.5, [12, 15, 20, 25], [.6, .4, .3, .2])) * env(0.5, 0.001, curva=9)
metti(b2, colpo, 1.0)
scrivi('saracinesca-giu', b2)

# bicchieri che brindano: due colpi di vetro, parziali alte che durano
b = np.zeros(int(1.6 * SR))
for tc, f0 in [(0, 2650), (0.012, 2790)]:
    metti(b, parziali(f0, [1, 2.71, 5.12, 8.21], 1.5, [3, 5, 9, 14], [1, .4, .2, .1]) * np.minimum(1, tt(1.5) / 0.0008), tc)
scrivi('brindisi', b, 0.55)

# posate sulla tavola: tintinnii metallici sparsi
d = 1.4; b = np.zeros(int(d * SR))
for _ in range(9):
    tc = rng.uniform(0, d - 0.4)
    metti(b, parziali(rng.uniform(2800, 4200), [1, 1.53, 2.4], 0.35, [25, 35, 50], [1, .5, .3]) * rng.uniform(0.3, 1) * np.minimum(1, tt(0.35) / 0.0005), tc)
scrivi('posate', b, 0.55)

# grattugia del parmigiano: colpi ritmati di rumore ruvido
d = 1.3; b = np.zeros(int(d * SR))
for k in range(8):
    ld = 0.12
    metti(b, banda(rumore(ld), 1500, 8000) * np.sin(np.pi * tt(ld) / ld) ** 2 * (0.6 + 0.4 * (k % 2)), 0.05 + k * 0.15)
scrivi('grattugia', b, 0.5)

# clacson: due colpi brevi «beep beep», nota doppia ricca di armoniche (come i clacson veri, 400 e 500 Hz)
b = np.zeros(int(1.0 * SR))
for tc, d in [(0, 0.22), (0.32, 0.38)]:
    t = tt(d)
    x = sum((1 / h) * (np.sin(2 * np.pi * 410 * h * t) + np.sin(2 * np.pi * 512 * h * t)) for h in range(1, 12))
    metti(b, banda(x, 250, 4000) * env(d, 0.01, r=0.03), tc)
scrivi('clacson', b, 0.6)

# borsa che si strappa: strappo di rumore che sale + crepitii
d = 0.7; t = tt(d); b = np.zeros(int(d * SR))
for k in range(0, len(b) - 1024, 256):
    c = 800 + 5000 * k / len(b)
    b[k:k + 1024] += banda(rumore(1024 / SR), c * 0.5, c * 1.5) * np.hanning(1024) * (1 - k / len(b)) ** 0.5
for _ in range(30):
    metti(b, banda(rumore(0.006), 2000, 9000) * env(0.006, 0.0003, curva=300) * rng.uniform(0.3, 1), rng.uniform(0, d - 0.05))
scrivi('strappo', b * np.minimum(1, t / 0.01), 0.6)

# passi sulla neve: quattro passi scricchiolanti
b = np.zeros(int(2.2 * SR))
for k in range(4):
    p = banda(rumore(0.25), 150, 2500) * env(0.25, 0.01, curva=14)
    for _ in range(25):
        metti(p, banda(rumore(0.004), 800, 6000) * env(0.004, 0.0002, curva=400) * rng.uniform(0.2, 0.7), rng.uniform(0, 0.2))
    metti(b, p * (0.7 + 0.3 * (k % 2)), 0.1 + k * 0.5)
scrivi('passi-neve', b, 0.5)

# aria della stanza: fondo bassissimo che toglie il silenzio «da studio» (si mette sotto tutto il reel)
d = 6.0; x = banda(rumore(d), 60, 1200)
x = x * (1 + 0.15 * np.sin(2 * np.pi * 0.21 * tt(d)))
k = int(0.5 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
scrivi('aria', x, 0.3)

print('suoni pronti in', OUT, ':', ', '.join(sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.wav'))))
