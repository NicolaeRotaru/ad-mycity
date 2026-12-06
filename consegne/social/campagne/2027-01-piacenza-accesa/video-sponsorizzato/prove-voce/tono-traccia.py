# La traccia del tono fra due istanti, per sentire «con gli occhi» se una frase sale o scende (6/12/2026 sera).
# L'ha scritta il giudice del reel di lancio: «Sei tu» di Achird saliva in fondo e suonava come una domanda.
# Regola: l'ultima parola di una chiusura deve SCENDERE (un'affermazione), non salire (una domanda).
# Autocorrelazione su finestre di 40 ms, passo 10 ms, 70-400 Hz. Stampa: secondo, Hz (- = muto o incerto), energia.
# Uso: python3 -I tono-traccia.py voce.wav <da_s> <a_s>   (wav 16 bit; da un mp3: ffmpeg -i x.mp3 -ac 1 voce.wav)
# Per variazione ed escursione di un file intero c'è tono.py.
import sys, wave, numpy as np
f, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
w = wave.open(f); sr = w.getframerate(); n = w.getnframes(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(float)
if ch > 1: x = x.reshape(-1, ch).mean(1)
x = x[int(t0*sr):int(t1*sr)]
win, hop = int(0.04*sr), int(0.01*sr)
out = []
for i in range(0, len(x)-win, hop):
    s = x[i:i+win] - x[i:i+win].mean()
    e = np.sqrt((s**2).mean())
    if e < 300: out.append((t0+i/sr, None, e)); continue
    ac = np.correlate(s, s, 'full')[win-1:]
    lo, hi = int(sr/400), int(sr/70)
    k = lo + np.argmax(ac[lo:hi])
    conf = ac[k]/ac[0]
    out.append((t0+i/sr, sr/k if conf > 0.45 else None, e))
for t, p, e in out[::2]:
    print(f"{t:6.2f} {('%5.0f' % p) if p else '   - '} {e:6.0f}")
