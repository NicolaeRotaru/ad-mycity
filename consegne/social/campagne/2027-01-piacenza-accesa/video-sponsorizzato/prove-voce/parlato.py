# Prepara la voce «parlata» del video dei negozi (4/12/2026, Nicola: «usa la voce che si avvicina di più a quella
# umana e fai in modo che sembri più umana possibile»).
# Parte dalla registrazione in una tirata sola (F-donna-parlato.mp3, 34,1 s) e:
#   1. toglie tre frasi intere lungo le pause naturali, perché il reel deve stare sotto i 30 s
#      («Allora lo sai…», «E a gennaio la gente esce meno.», «Ecco:»). Nessuna accelerazione, nessun taglio dentro le parole;
#   2. accorcia le pause troppo lunghe tenendo l'inizio e la fine di ognuna, così i respiri restano;
#   3. scalda un poco il timbro (bassi medi su, punta metallica giù) e mette la voce in una stanza piccola (riverbero leggero).
# Scrive intera.mp3 e battute.json (dove comincia ogni frase nel nuovo tempo: il montaggio aggancia lì le inquadrature).
# Uso: python3 -I parlato.py <F-donna-parlato.mp3> <cartella di uscita>
import json, subprocess, sys
import numpy as np

SR = 44100
src, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
FINE = len(x) / SR

# Le frasi della registrazione: (testo, inizio, fine) in secondi, misurate sulle pause (silencedetect −30/−36 dB).
FRASI = [
    ('Hai un negozio a Piacenza?', 0.07, 1.50),
    ('Allora lo sai...', 1.96, 3.06),
    ('il sei gennaio queste luci si spengono.', 3.16, 5.52),
    ('E a gennaio la gente esce meno.', 5.99, 8.12),
    ('Però tu la serranda la alzi lo stesso.', 8.38, 10.78),
    ('Ecco:', 11.25, 11.91),
    ('con MyCity i tuoi clienti possono ordinarti qualcosa anche quando sei chiuso.', 12.04, 17.00),
    ('Entrare non ti costa niente.', 17.15, 18.93),
    ('Paghi il dieci per cento solo su quello che vendi con noi.', 19.21, 22.38),
    ('La pagina te la prepariamo noi,', 22.87, 24.60),
    ('e le consegne le facciamo noi.', 24.77, 26.31),
    ('E i clienti...', 26.68, 27.59),
    ('restano tuoi.', 28.06, 28.98),
    ('La tua vetrina può restare accesa.', 29.58, 31.42),
    ('Scrivici ENTRO,', 31.86, 33.16),
    ('in privato.', 33.33, FINE),
]
VIA = {'Allora lo sai...', 'E a gennaio la gente esce meno.', 'Ecco:'}
# Punti dentro le frasi dove deve cadere un'inquadratura (pause brevi misurate, o stima per sillabe dove la pausa non c'è).
PUNTI = {'queste': 4.19, 'si spengono': 4.98, 'la alzi': 9.62, 'possono': 13.23, 'ordinarti': 13.91, 'anche': 15.53, 'solo': 20.54, 'ENTRO': 32.60}
# Pausa voluta dopo ogni frase tenuta (s): fra frasi ~0,3; dopo una virgola resta quella che c'è; «E i clienti… restano tuoi» respira.
PAUSA = {'Hai un negozio a Piacenza?': 0.36, 'E i clienti...': 0.38, 'La pagina te la prepariamo noi,': 0.17, 'Scrivici ENTRO,': 0.17}
PAUSA_BASE = 0.30
XF = int(0.015 * SR)  # dissolvenza fra i due pezzi di una pausa (dentro il silenzio)

tenute = [f for f in FRASI if f[0] not in VIA]
pezzi, battute, t = [], [], 0.0
for i, (testo, ini, fin) in enumerate(tenute):
    # pezzo = frase + la sua parte di pausa prima e dopo, tutto audio originale contiguo
    if i == 0:
        a = 0.0
    else:
        a = ini - pre_dopo
    if i + 1 < len(tenute):
        g = PAUSA.get(testo, PAUSA_BASE)
        nxt = tenute[i + 1]
        # quanta pausa c'è davvero prima della frase dopo e dopo questa (dove la registrazione aveva una frase tolta, conta il bordo vero)
        orig_idx = FRASI.index(nxt)
        spazio_prima = nxt[1] - FRASI[orig_idx - 1][2]
        orig_me = FRASI.index((testo, ini, fin))
        spazio_dopo = FRASI[orig_me + 1][1] - fin
        post = min(g / 2, spazio_prima - 0.01)
        pre = min(g - post, spazio_dopo - 0.01)
        b = fin + pre
        pre_dopo = post
    else:
        b = FINE
    seg = x[int(a * SR):int(b * SR)].copy()
    # dove questo pezzo entra nel nuovo tempo (la dissolvenza sovrappone XF campioni al pezzo prima)
    inizio_nuovo = t - (XF / SR if i > 0 else 0)
    battute.append({'testo': testo, 't': round(inizio_nuovo + (ini - a), 3), 'fine': round(inizio_nuovo + (fin - a), 3)})
    for nome, tp in PUNTI.items():
        if ini <= tp < fin:
            battute[-1].setdefault('punti', {})[nome] = round(inizio_nuovo + (tp - a), 3)
    pezzi.append(seg)
    t = inizio_nuovo + len(seg) / SR

# cucitura con dissolvenza a potenza costante (solo dentro le pause)
y = pezzi[0]
for p in pezzi[1:]:
    k = np.linspace(0, np.pi / 2, XF)
    mezzo = y[-XF:] * np.cos(k) + p[:XF] * np.sin(k)
    y = np.concatenate([y[:-XF], mezzo, p[XF:]])

# la registrazione finisce su «privato» mentre la vocale sta ancora scendendo (−27 dB nell'ultimo pezzetto):
# la si accompagna a zero in 80 ms e si lascia 0,7 s d'aria, così la stanza chiude la frase invece di tagliarla
nf = int(0.08 * SR)
y[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
y = np.concatenate([y, np.zeros(int(0.7 * SR))])

# stanza piccola: risposta all'impulso sintetica (rumore che decade, RT60 ~0,32 s, scura), 8 ms di ritardo, bagnato −19 dB
rng = np.random.default_rng(7)
n_ir = int(0.45 * SR)
tt = np.arange(n_ir) / SR
ir = rng.standard_normal(n_ir) * np.exp(-6.91 * tt / 0.32)
# scurire la coda: media mobile crescente (le alte muoiono prima)
ir = np.convolve(ir, np.ones(6) / 6, mode='same')
ir = np.concatenate([np.zeros(int(0.008 * SR)), ir])
ir /= np.sqrt((ir ** 2).sum())
L = len(y) + len(ir) - 1
nfft = 1 << (L - 1).bit_length()
wet = np.fft.irfft(np.fft.rfft(y, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(y)]
wet *= np.sqrt((y ** 2).mean() / max((wet ** 2).mean(), 1e-12)) * 10 ** (-19 / 20)
z = y + wet
z /= max(1.0, np.abs(z).max() / 0.95)

tmp = out.rstrip('/') + '/_grezza.wav'
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=z.astype(np.float64).tobytes(), check=True)
# timbro: bassi medi +1,5 dB (calore), 3,5 kHz −1 dB e sopra 8 kHz −2 dB (meno punta metallica). Niente compressore: la dinamica resta quella parlata.
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af',
                'highpass=f=70,equalizer=f=210:t=q:w=0.9:g=1.5,equalizer=f=3500:t=q:w=1.4:g=-1,highshelf=f=8000:g=-2',
                '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k', out.rstrip('/') + '/intera.mp3'], check=True)
subprocess.run(['rm', '-f', tmp])
durata = len(z) / SR
json.dump({'origine': 'F-donna-parlato.mp3 (ElevenLabs v3, voce A, testo parlato in una tirata sola)', 'durata': round(durata, 3),
           'tolte': sorted(VIA), 'battute': battute}, open(out.rstrip('/') + '/battute.json', 'w'), ensure_ascii=False, indent=1)
print(f'durata {durata:.2f} s con 0,7 s d\'aria in fondo (era {FINE:.2f})')
for b in battute:
    print(f"{b['t']:6.2f}–{b['fine']:6.2f}  {b['testo']}  {b.get('punti', '')}")
