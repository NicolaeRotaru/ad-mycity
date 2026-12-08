# Quanto sale e scende la voce: altezza per autocorrelazione (40 ms a passi di 10 ms, 70-400 Hz), in semitoni.
# Uso: python3 -I tono.py <file.mp3> [...]   → «variazione» (deviazione) ed «escursione» (p5-p95) di ogni file.
# 5/12/2026 sera: la traccia (tempo, altezza) è una funzione a sé, così parlato.py misura anche quanto cala il tono
# nella seconda metà (referto «prosodia»). I numeri stampati dal comando sono gli stessi di prima.
import sys, subprocess
import numpy as np

SR_TONO = 16000


def carica(path):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR_TONO), '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768


def traccia(path):
    """[(secondi, Hz)] dei pezzi sonori e con un'altezza chiara (energia sopra metà del 60° percentile, autocorrelazione > 0,45)."""
    x = carica(path)
    n = 640; hop = 160; out = []; en = []
    for i in range(0, len(x) - n, hop):
        f = x[i:i + n] * np.hanning(n); e = np.sqrt((f ** 2).mean()); en.append(e)
        ac = np.correlate(f, f, 'full')[n - 1:]
        lo, hi = int(SR_TONO / 400), int(SR_TONO / 70)
        k = lo + np.argmax(ac[lo:hi]); out.append(((i + n / 2) / SR_TONO, e, SR_TONO / k, ac[k] / (ac[0] + 1e-9)))
    if not en:
        return []
    thr = np.percentile(en, 60) * 0.5
    return [(t, p) for t, e, p, c in out if e > thr and c > 0.45]


def f0s(path):
    v = np.array([p for t, p in traccia(path)])
    st = 12 * np.log2(v / np.median(v))
    return len(v), np.std(st), np.percentile(st, 95) - np.percentile(st, 5)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        nv, sd, rg = f0s(p); print(f'{p:34s} variazione {sd:4.1f} semitoni · escursione {rg:4.1f}')
