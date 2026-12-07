# Allunga una voce finita senza cambiarne il tono (7/12/2026 sera).
#
# Perché esiste. Nicola, 7/12 23:1x: «gli errori della A è che va veloce» e «riesci a diminuire ancora di pochissimo la voce
# per farla sembrare meno robotica». Rifare la voce costa una presa del piano gratuito di Google e cambia il modo di dire le
# frasi che a Nicola piacciono; allungare quella che c'è no. Si usa il filtro rubberband di ffmpeg, che cambia la durata e
# lascia uguali tono e timbro.
#
# Cosa fa, nell'ordine:
#   1. allarga le pause fra una frase e l'altra (--pausa-min: ogni pausa più corta diventa almeno così lunga);
#   2. rallenta le frasi indicate una per una (--frase "inizio del testo=fattore", fattore < 1 = più lenta);
#   3. rallenta tutta la voce (--tempo, per esempio 0.96 = il 4% più lenta);
#   4. riscrive battute.json: inizio e fine di ogni frase e i punti dentro le frasi, che il montaggio usa per agganciare le scene.
#
# Uso: python3 -I allunga-voce.py <cartella voce> <cartella nuova> [--tempo 0.96] [--pausa-min 0.40] [--frase "Su quell=0.88"]...
# Le pause allargate si riempiono col silenzio della pausa stessa (ripetuto), non con zeri, così non c'è un buco di fondo.
import sys, json, subprocess, argparse
from pathlib import Path
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--tempo', type=float, default=1.0)
ap.add_argument('--pausa-min', type=float, default=0.0)
# 7/12 23:58, collaudo della A-19: con --pausa-min otto pause di fila uscivano lunghe uguali (0,42 s), «un metronomo». --pausa-mappa a,b,c,d
# allunga le pause in proporzione: la durata a diventa c, la b diventa d, in mezzo in linea retta. Una pausa non si accorcia mai.
ap.add_argument('--pausa-mappa', default='')
ap.add_argument('--frase', action='append', default=[])
a = ap.parse_args()
if not (0.8 <= a.tempo <= 1.0): sys.exit('--tempo va fra 0.8 e 1.0: oltre si sente il filtro')
src, dst = Path(a.src), Path(a.dst)
meta = json.loads((src / 'battute.json').read_text(encoding='utf-8'))
B = meta['battute']
SR = 48000

def leggi(p):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def stira(x, f):
    if abs(f - 1) < 1e-6 or len(x) == 0: return x
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                          '-af', f'rubberband=tempo={f}:pitch=1:formant=preserved:pitchq=quality', '-f', 'f32le', '-'],
                         input=x.tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(out, dtype=np.float32).copy()
    # il filtro abbassa un poco il volume (−1,3 dB misurato sulla frase del prezzo dello spot B): si rimette quello di prima
    rx, ry = np.sqrt(np.mean(x ** 2)), np.sqrt(np.mean(y ** 2))
    return y * (rx / ry) if ry > 0 else y

fattori = {}
for s in a.frase:
    k, v = s.rsplit('=', 1); f = float(v)
    if not (0.8 <= f <= 1.0): sys.exit(f'il fattore di «{k}» va fra 0.8 e 1.0')
    trovate = [i for i, b in enumerate(B) if b['testo'].startswith(k)]
    if len(trovate) != 1: sys.exit(f'«{k}»: trovo {len(trovate)} frasi che cominciano così, ne serve una')
    fattori[trovate[0]] = f

x = leggi(src / 'intera.mp3')
n = len(x)
pezzi, nuove = [], []
pos = 0  # campioni già scritti nella voce nuova (prima del tempo globale)
def aggiungi(seg):
    global pos
    pezzi.append(seg); pos += len(seg)

cur = 0
for i, b in enumerate(B):
    t, fine = int(round(b['t'] * SR)), int(round(b['fine'] * SR))
    pausa = x[cur:t]
    voluta = 0.0
    if i > 0 and a.pausa_min > 0: voluta = a.pausa_min
    if i > 0 and a.pausa_mappa:
        pa, pb, pc, pd = (float(v) for v in a.pausa_mappa.split(','))
        voluta = max(voluta, pc + (len(pausa) / SR - pa) * (pd - pc) / (pb - pa))
    if voluta > 0 and len(pausa) < voluta * SR and len(pausa) > 0:
        manca = int(voluta * SR) - len(pausa)
        m = len(pausa) // 2  # il silenzio di mezzo si ripete fino alla lunghezza chiesta
        riemp = np.resize(pausa[max(0, m - len(pausa) // 4): m + len(pausa) // 4 + 1], manca)
        pausa = np.concatenate([pausa[:m], riemp, pausa[m:]])
    aggiungi(pausa)
    f = fattori.get(i, 1.0)
    seg = stira(x[t:fine], f)
    nt = pos / SR
    punti = {k: round(nt + (p - b['t']) / f, 3) for k, p in (b.get('punti') or {}).items()}
    aggiungi(seg)
    nuove.append({**b, 't': round(nt, 3), 'fine': round(pos / SR, 3), **({'punti': punti} if b.get('punti') is not None else {})})
    cur = fine
aggiungi(x[cur:])
y = np.concatenate(pezzi)
prima = len(y) / SR
y = stira(y, a.tempo)
k = (len(y) / SR) / prima  # fattore vero del filtro, misurato
for b in nuove:
    b['t'] = round(b['t'] * k, 3); b['fine'] = round(b['fine'] * k, 3)
    if b.get('punti'): b['punti'] = {p: round(v * k, 3) for p, v in b['punti'].items()}

dst.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '2',
                str(dst / 'intera.mp3')], input=y.astype(np.float32).tobytes(), check=True)
meta['battute'] = nuove
meta['durata'] = round(len(y) / SR, 2)
meta['origine'] = (f"{meta.get('origine', '')} — allungata con allunga-voce.py da {src.name}: tempo {a.tempo}, pausa minima {a.pausa_min} s" + (f', pause in proporzione {a.pausa_mappa}' if a.pausa_mappa else '')
                   + (', frasi ' + ', '.join(f'«{B[i]["testo"][:24]}» {f}' for i, f in fattori.items()) if fattori else ''))
(dst / 'battute.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'voce {n / SR:.2f} s → {len(y) / SR:.2f} s (fattore del filtro misurato {k:.4f}) → {dst}')
for b in nuove: print(f"  {b['t']:6.2f}–{b['fine']:6.2f}  {b['testo']}")
