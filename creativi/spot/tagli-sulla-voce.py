# Il taglio cade sulla voce? (8/12/2026, dal metodo del direttore creativo sugli spot A e B di MyCity, 7/12).
# Ogni cambio di inquadratura porta un fruscio da t-0,12 a t+0,04 s. Se lì sotto la voce parla, il fruscio copre una sillaba
# e il cambio di clip si sente «strano» (Nicola, 7/12 23:1x, sullo spot B). Il taglio giusto cade nella pausa: voce sotto −40 dB.
# Uso: python3 -I tagli-sulla-voce.py <spot.piano.json>      (lo scrive monta-spot.mjs accanto allo spot)
# Esce con 1 se almeno un taglio cade sulla voce.
import sys, json, subprocess
from pathlib import Path
import numpy as np
SR = 24000
P = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(Path(P['voce']) / 'intera.mp3'), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.int16).astype(float) / 32768
da = P.get('voce_da', 0)
def livello(a, b):
    a, b = a - da, b - da
    s = x[max(0, int(a * SR)):max(0, int(b * SR))]; w = int(0.01 * SR)
    if len(s) < w: return -120.0
    return max(20 * np.log10(np.sqrt(np.mean(s[i:i + w] ** 2)) + 1e-9) for i in range(0, len(s) - w + 1, w))
sbagliati = 0
for q in P['inquadrature'][1:]:
    c = q['t0']; L = livello(c - 0.12, c + 0.04)
    t = c
    while t < c + 1 and livello(t, t + 0.02) < -35: t += 0.01
    ok = L < -40; sbagliati += not ok
    print(f"{q['id']:<14} taglio {c:6.2f} s  voce sotto il fruscio {L:5.0f} dB  la voce riparte dopo {t - c:4.2f} s  {'nel silenzio' if ok else 'SULLA VOCE'}")
print(f'tagli sulla voce: {sbagliati} su {len(P["inquadrature"]) - 1}')
sys.exit(1 if sbagliati else 0)
