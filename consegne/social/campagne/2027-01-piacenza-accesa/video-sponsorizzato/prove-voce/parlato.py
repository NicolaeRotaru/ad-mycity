# Prepara la voce «parlata» dei video (standard firmato da Nicola il 5/12/2026 07:41: ElevenLabs v3 voce A, testo scritto come si parla,
# letto tutto d'un fiato, poi questo programma). Parte da una registrazione in una tirata sola e:
#   1. trova da solo dove comincia e finisce ogni frase del copione, lungo le pause vere (5/12/2026 17:30: prima i secondi erano
#      misurati a mano per una sola registrazione); può togliere frasi intere lungo le pause, mai dentro le parole, mai accelerando;
#   2. accorcia le pause troppo lunghe tenendo l'inizio e la fine di ognuna, così i respiri restano;
#   3. dà squillo alla voce (presenza a 3 kHz, niente tagli agli acuti) e la mette in una stanza piccola e vicina (riverbero leggero).
#      5/12/2026 sera: prima scaldava il timbro tagliando gli acuti, e Nicola la sentiva «anestetizzata» (riunione-frasi-2/voce.md: −1,6 dB di presenza).
# Scrive intera.mp3 e battute.json (dove comincia ogni frase nel nuovo tempo: il montaggio aggancia lì le inquadrature).
# Uso: python3 -I parlato.py <registrazione.mp3> <cartella di uscita> <copione.json>
# copione.json: {"frasi": [...], "via": [frasi da togliere], "pausa": {frase: secondi dopo}, "pausa_base": 0.30,
#                "punti": {"parole dentro una frase": "frase"}, "origine": "testo per battute.json"}
import json, re, subprocess, sys
import numpy as np

SR = 44100
src, out, cop = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
FINE = len(x) / SR

# ——— 1. dove si parla: inviluppo a passi di 10 ms, voce dove supera la soglia; buchi sotto 80 ms sono consonanti, non pause ———
HOP, WIN = int(0.010 * SR), int(0.030 * SR)
NF = (len(x) - WIN) // HOP
DB = 20 * np.log10(np.maximum(np.array([np.sqrt(np.mean(x[i * HOP:i * HOP + WIN] ** 2)) for i in range(NF)]), 1e-9))
def parlato_a(soglia_db):
    n = NF
    on = DB > soglia_db
    seg, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            seg.append([i * HOP / SR, (j * HOP + WIN) / SR]); i = j
        else: i += 1
    unito = []
    for s in seg:
        if unito and s[0] - unito[-1][1] < 0.08: unito[-1][1] = s[1]
        else: unito.append(s)
    return [s for s in unito if s[1] - s[0] >= 0.05]

def sillabe(t):
    t = t.lower().replace('mycity', 'maisiti')
    return max(1, len(re.findall(r'[aeiouàèéìòóù]+', t)))

frasi = cop['frasi']
n = len(frasi)
for soglia in (-36, -33, -30, -27):
    S = parlato_a(soglia)
    if len(S) >= n: break
else:
    sys.exit(f'Nella registrazione trovo {len(S)} pezzi di voce e il copione ha {n} frasi: la lettura non ha le pause fra le frasi.')

# ——— 2. quali pezzi formano ogni frase: la divisione che rispetta di più la lunghezza in sillabe, con le pause lunghe fra le frasi ———
syl = [sillabe(f) for f in frasi]
parlato_tot = sum(e - s for s, e in S)
r = parlato_tot / sum(syl)
m = len(S)
def costo(i, a, b):  # frase i fatta dei pezzi a..b
    dur = S[b][1] - S[a][0]
    atteso = syl[i] * r
    c = ((dur - atteso) / atteso) ** 2
    c += sum(max(0.0, S[k + 1][0] - S[k][1] - 0.22) * 6 for k in range(a, b))  # una pausa lunga dentro una frase è sospetta
    return c
INF = float('inf')
best = [[INF] * (m + 1) for _ in range(n + 1)]; da = [[-1] * (m + 1) for _ in range(n + 1)]
best[0][0] = 0.0
for i in range(1, n + 1):
    for b in range(i, m + 1):
        for a in range(i - 1, b):
            if best[i - 1][a] == INF: continue
            c = best[i - 1][a] + costo(i - 1, a, b - 1)
            if c < best[i][b]: best[i][b], da[i][b] = c, a
gruppi, b = [], m
for i in range(n, 0, -1):
    a = da[i][b]; gruppi.append((a, b - 1)); b = a
gruppi.reverse()
FRASI = [(frasi[i], round(S[a][0], 3), round(S[b][1], 3)) for i, (a, b) in enumerate(gruppi)]
interne = {i: [S[k + 1][0] for k in range(a, b)] for i, (a, b) in enumerate(gruppi)}  # dove la voce riparte dopo una pausa breve

# punti dentro una frase (dove deve cadere un taglio): per sillabe, agganciati a una ripartenza vera se è vicina
PUNTI = {}
for parola, frase in cop.get('punti', {}).items():
    i = frasi.index(frase)
    k = frase.index(parola)
    prima = len(re.findall(r'[aeiouàèéìòóù]+', frase[:k].lower().replace('mycity', 'maisiti')))
    _, ini, fin = FRASI[i]
    stima = ini + prima / syl[i] * (fin - ini)
    vicine = [t for t in interne[i] if abs(t - stima) < 0.2]
    if vicine:
        PUNTI[parola] = round(min(vicine, key=lambda t: abs(t - stima)), 3)
        continue
    # senza una pausa vicina: il confine fra due parole è quasi sempre una valle dell'inviluppo; la più profonda entro 0,2 s
    a0, a1 = int((stima - 0.2) * SR / HOP), int((stima + 0.2) * SR / HOP)
    fin_ = DB[a0:a1]
    j = int(np.argmin(fin_))
    PUNTI[parola] = round((a0 + j) * HOP / SR + WIN / 2 / SR if fin_[j] < np.median(fin_) - 6 else stima, 3)

VIA = set(cop.get('via', []))
PAUSA = cop.get('pausa', {})
PAUSA_BASE = cop.get('pausa_base', 0.30)
XF = int(0.015 * SR)  # dissolvenza fra i due pezzi di una pausa (dentro il silenzio)

# ——— 3. cucitura: ogni frase tenuta con la sua parte di pausa prima e dopo, tutto audio originale contiguo ———
tenute = [f for f in FRASI if f[0] not in VIA]
pezzi, battute, t, pre_dopo = [], [], 0.0, 0.0
for i, (testo, ini, fin) in enumerate(tenute):
    a = 0.0 if i == 0 else ini - pre_dopo
    if i + 1 < len(tenute):
        g = PAUSA.get(testo, PAUSA_BASE)
        nxt = tenute[i + 1]
        orig_idx = FRASI.index(nxt)
        spazio_prima = nxt[1] - FRASI[orig_idx - 1][2]
        spazio_dopo = FRASI[FRASI.index((testo, ini, fin)) + 1][1] - fin
        post = min(g / 2, spazio_prima - 0.01)
        pre = min(g - post, spazio_dopo - 0.01)
        b = fin + pre
        pre_dopo = post
    else:
        b = FINE
    seg = x[int(a * SR):int(b * SR)].copy()
    inizio_nuovo = t - (XF / SR if i > 0 else 0)
    battute.append({'testo': testo, 't': round(inizio_nuovo + (ini - a), 3), 'fine': round(inizio_nuovo + (fin - a), 3)})
    for nome, tp in PUNTI.items():
        if ini <= tp < fin:
            battute[-1].setdefault('punti', {})[nome] = round(inizio_nuovo + (tp - a), 3)
    pezzi.append(seg)
    t = inizio_nuovo + len(seg) / SR

y = pezzi[0]
for p in pezzi[1:]:
    k = np.linspace(0, np.pi / 2, XF)
    mezzo = y[-XF:] * np.cos(k) + p[:XF] * np.sin(k)
    y = np.concatenate([y[:-XF], mezzo, p[XF:]])

# l'ultima parola si accompagna a zero in 80 ms e restano 0,7 s d'aria, così la stanza chiude la frase invece di tagliarla
fine_voce = tenute[-1][2] - (FINE - len(y) / SR)
y = y[:int(min(len(y) / SR, fine_voce + 0.12) * SR)]
nf = int(0.08 * SR)
y[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
y = np.concatenate([y, np.zeros(int(0.7 * SR))])

# stanza piccola: risposta all'impulso sintetica (rumore che decade, RT60 ~0,32 s, scura), 8 ms di ritardo, bagnato −24 dB (era −19: più vicina)
rng = np.random.default_rng(7)
n_ir = int(0.45 * SR)
tt = np.arange(n_ir) / SR
ir = rng.standard_normal(n_ir) * np.exp(-6.91 * tt / 0.32)
ir = np.convolve(ir, np.ones(6) / 6, mode='same')
ir = np.concatenate([np.zeros(int(0.008 * SR)), ir])
ir /= np.sqrt((ir ** 2).sum())
L = len(y) + len(ir) - 1
nfft = 1 << (L - 1).bit_length()
wet = np.fft.irfft(np.fft.rfft(y, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(y)]
wet *= np.sqrt((y ** 2).mean() / max((wet ** 2).mean(), 1e-12)) * 10 ** (-24 / 20)
z = y + wet
z /= max(1.0, np.abs(z).max() / 0.95)

tmp = out.rstrip('/') + '/_grezza.wav'
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=z.astype(np.float64).tobytes(), check=True)
# timbro: bassi medi +1 dB, presenza +2 dB a 3 kHz (squillo), acuti lasciati come sono. Niente compressore: provato, schiaccia gli accenti (da 7,4 a 4,8 dB).
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af',
                'highpass=f=70,equalizer=f=210:t=q:w=0.9:g=1,equalizer=f=3000:t=q:w=1.2:g=2',
                '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k', out.rstrip('/') + '/intera.mp3'], check=True)
subprocess.run(['rm', '-f', tmp])
durata = len(z) / SR
json.dump({'origine': cop.get('origine', src), 'durata': round(durata, 3), 'tolte': sorted(VIA),
           'frasi_trovate': [{'testo': f, 'ini': a, 'fine': b} for f, a, b in FRASI], 'battute': battute},
          open(out.rstrip('/') + '/battute.json', 'w'), ensure_ascii=False, indent=1)
print(f'soglia {soglia} dB, {m} pezzi di voce per {n} frasi; durata {durata:.2f} s con 0,7 s d\'aria in fondo (registrazione {FINE:.2f})')
for f, a, b in FRASI:
    print(f'  trovata {a:6.2f}–{b:6.2f}  {f}')
for b in battute:
    print(f"{b['t']:6.2f}–{b['fine']:6.2f}  {b['testo']}  {b.get('punti', '')}")
