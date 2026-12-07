# Intonazione della fine di ogni frase di una voce finita (7/12/2026): dice se un'affermazione sale come una domanda.
#
# Perché esiste. Il 7/12 il direttore creativo ha sentito «Quando riapri, lo prepari tu?» nello spot B: una domanda dove
# il copione dice un'affermazione. Il giudice d'ascolto a parole (Gemini) non serve a questo: ha chiamato «domanda» anche
# una presa che scendeva di 8 semitoni, perché giudica dal testo e non dal suono. Questa è la misura: l'altezza della voce
# con Praat (parselmouth), frase per frase, sui tempi di battute.json.
#
# La regola. Una frase che finisce col punto «sale» quando gli ultimi 60 ms stanno più di 2 semitoni sopra la mediana
# della frase E più di 4 semitoni sopra il suo ultimo quinto: è lo scatto in su di fine frase che fa la domanda.
# Tarata sulle prese del 7/12: «Quando riapri, lo prepari tu.» vecchia (+7,7 st, sale), «Lo prepari tu, quando riapri.»
# B4b (−3,7 st, scende), «Hai venduto a serranda chiusa.» (−5,7 st, scende).
#
# Uso: python3 -I intonazione.py <cartella della voce con intera.mp3 e battute.json>
#      (serve parselmouth: pip install praat-parselmouth)
# Exit: 0 nessuna affermazione sale · 1 almeno una sale · 2 non ho potuto misurare
import sys, json, subprocess
from pathlib import Path

try:
    import numpy as np, parselmouth
except ImportError:
    print('Manca parselmouth: pip install praat-parselmouth'); sys.exit(2)

if len(sys.argv) != 2:
    print('Uso: python3 -I intonazione.py <cartella della voce con intera.mp3 e battute.json>'); sys.exit(2)
cart = Path(sys.argv[1])
try:
    battute = json.loads((cart / 'battute.json').read_text(encoding='utf-8'))['battute']
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(cart / 'intera.mp3'), '-ac', '1', '-ar', '24000',
                          '-f', 's16le', '-'], capture_output=True, check=True).stdout
except Exception as e:
    print('Non ho potuto leggere la voce:', e); sys.exit(2)
SR = 24000
x = np.frombuffer(raw, dtype=np.int16).astype(float) / 32768

salgono = []
for b in battute:
    a, f = int(b['t'] * SR), int(b['fine'] * SR)
    seg = x[a:f]
    p = parselmouth.Sound(seg, SR).to_pitch_ac(time_step=0.01, pitch_floor=70, pitch_ceiling=260)
    f0 = p.selected_array['frequency']; idx = np.flatnonzero(f0 > 0)
    # 7/12 23:18: un respiro dopo la fine della frase veniva letto come una nota alta (258 Hz su una voce che chiude a 81) e faceva
    # «salire» una frase che scende. Si tolgono in coda i pezzetti di voce di al massimo 4 campioni staccati dal resto da 80 ms o più.
    for _ in range(2):
        if len(idx) < 12: break
        salti = np.flatnonzero(np.diff(idx) >= 8)
        coda = idx[salti[-1] + 1:] if len(salti) else idx[:0]
        # collaudo A-19 (7/12 23:58): si toglie solo se è almeno 8 dB sotto la frase, cioè un respiro e non una sillaba vera
        if len(salti) and len(coda) <= 4:
            tt = p.xs()[coda]; pez = np.concatenate([seg[max(0, int((u - 0.01) * SR)): int((u + 0.01) * SR)] for u in tt])
            rms = lambda z: 20 * np.log10(np.sqrt(np.mean(z ** 2)) + 1e-9)
            if rms(pez) <= rms(seg) - 8: idx = idx[:salti[-1] + 1]
            else: break
        else: break
    v = f0[idx]
    if len(v) < 8:
        print(f"  ?     {b['testo']}  (poca voce, non misurata)"); continue
    st = 12 * np.log2(v / np.median(v))
    n = len(st)
    quinto = float(np.median(st[int(n * 0.8):]))
    ultimi = float(np.median(st[-6:]))
    sale = b['testo'].rstrip().endswith('.') and ultimi > 2 and (ultimi - quinto) > 4
    if sale: salgono.append(b['testo'])
    print(f"  {'SALE ' if sale else 'ok   '} ultimo quinto {quinto:+5.1f} st · ultimi 60 ms {ultimi:+5.1f} st  {b['testo']}")

if salgono:
    print(f"\n{len(salgono)} affermazioni su {len(battute)} salgono come una domanda: " + ' | '.join(salgono)); sys.exit(1)
print(f"\nNessuna affermazione sale: {len(battute)} frasi misurate."); sys.exit(0)
