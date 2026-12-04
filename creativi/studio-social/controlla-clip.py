# Cerca nelle clip AI le cose «senza senso» (Nicola, 4/12/2026: «il muro che si sposta, cose che appaiono dal nulla»).
# Per ogni coppia di fotogrammi misura il movimento (flusso ottico) e sposta il fotogramma prima dove il movimento
# dice che deve andare. Quello che resta diverso NON si spiega col movimento: un oggetto che compare o sparisce,
# una parete che si deforma, una mano che si scioglie. Si misura quanta parte dell'immagine resta diversa e dove.
# In più: quanto è «storto» il movimento (pareti che scorrono in direzioni diverse invece di muoversi insieme).
# Uso: python3 controlla-clip.py video-ai/<id> [video-ai/<id2> …] [--json esito.json] [--macchie cartella]
#   → una riga per clip con i voti e i secondi sospetti; con --macchie salva il fotogramma peggiore con la zona segnata.
import sys, os, json
import numpy as np
import cv2

args = [a for a in sys.argv[1:] if not a.startswith('--')]
def opz(nome):
    return sys.argv[sys.argv.index(nome) + 1] if nome in sys.argv else None
out_json, macchie = opz('--json'), opz('--macchie')
args = [a for a in args if a not in (out_json, macchie)]
if macchie: os.makedirs(macchie, exist_ok=True)
W, H = 360, 640  # si lavora piccolo: basta per vedere le macchie, e va veloce

def fotogrammi(cart):
    fs = sorted(f for f in os.listdir(cart) if f.startswith('f') and f.endswith('.jpg'))
    return [os.path.join(cart, f) for f in fs]

esiti = []
for cart in args:
    fs = fotogrammi(cart)
    if len(fs) < 3:
        continue
    prev = cv2.resize(cv2.imread(fs[0]), (W, H)); pg = cv2.cvtColor(prev, cv2.COLOR_BGR2GRAY)
    grid = np.dstack(np.meshgrid(np.arange(W), np.arange(H))).astype(np.float32)
    per_fot = []
    peggiore = (0, None, None)
    for k, f in enumerate(fs[1:], start=1):
        cur = cv2.resize(cv2.imread(f), (W, H)); cg = cv2.cvtColor(cur, cv2.COLOR_BGR2GRAY)
        flow = cv2.calcOpticalFlowFarneback(cg, pg, None, 0.5, 4, 21, 3, 7, 1.5, 0)
        mappa = grid + flow
        rif = cv2.remap(prev, mappa[..., 0], mappa[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        err = cv2.absdiff(cur, rif).max(axis=2).astype(np.float32)
        err = cv2.GaussianBlur(err, (9, 9), 0)
        nuovo = (err > 38).astype(np.uint8)  # quello che il movimento non spiega
        nuovo = cv2.morphologyEx(nuovo, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        bordo = np.zeros_like(nuovo); bordo[8:-8, 8:-8] = 1  # i bordi entrano e escono per il movimento della camera
        area = float((nuovo * bordo).mean())
        # movimento «storto»: dentro una zona piccola il flusso dovrebbe essere quasi uguale; se varia molto, la cosa si deforma
        mag = np.linalg.norm(flow, axis=2)
        gx = cv2.Sobel(flow[..., 0], cv2.CV_32F, 1, 0) ** 2 + cv2.Sobel(flow[..., 0], cv2.CV_32F, 0, 1) ** 2
        gy = cv2.Sobel(flow[..., 1], cv2.CV_32F, 1, 0) ** 2 + cv2.Sobel(flow[..., 1], cv2.CV_32F, 0, 1) ** 2
        storto = float(np.percentile(np.sqrt(gx + gy), 99))
        per_fot.append((k, area, storto, float(mag.mean())))
        if area > peggiore[0]:
            peggiore = (area, k, (cur.copy(), nuovo * bordo))
        prev, pg = cur, cg
    aree = np.array([p[1] for p in per_fot]); storti = np.array([p[2] for p in per_fot]); moto = np.array([p[3] for p in per_fot])
    base = float(np.median(aree)) if len(aree) else 0
    # sospetti: fotogrammi dove la parte non spiegata è molto più grande del solito per quella clip
    soglia = max(0.004, base * 4)
    sospetti = [p[0] for p in per_fot if p[1] > soglia]
    voto = {
        'clip': os.path.basename(cart.rstrip('/')),
        'fotogrammi': len(fs),
        'comparse_max_pct': round(float(aree.max()) * 100, 2),     # % d'immagine che cambia senza spiegazione, nel fotogramma peggiore
        'comparse_mediana_pct': round(base * 100, 2),
        'deformazione_p99': round(float(np.percentile(storti, 95)), 2),
        'movimento_medio_px': round(float(moto.mean()), 2),
        'secondi_sospetti': sorted({round(k / 30, 1) for k in sospetti}),
        'fotogramma_peggiore': peggiore[1],
    }
    if macchie and peggiore[2] is not None:
        img, m = peggiore[2]
        rosso = img.copy(); rosso[m > 0] = (0, 0, 255)
        cv2.imwrite(os.path.join(macchie, f"{voto['clip']}-f{peggiore[1]:04d}.jpg"), np.hstack([img, cv2.addWeighted(img, 0.5, rosso, 0.5, 0)]))
    esiti.append(voto)
    print(f"{voto['clip']:<22} comparse max {voto['comparse_max_pct']:>5}%  mediana {voto['comparse_mediana_pct']:>5}%  deformazione {voto['deformazione_p99']:>6}  moto {voto['movimento_medio_px']:>5}px  sospetti a {voto['secondi_sospetti'][:8]}")
if out_json:
    json.dump(esiti, open(out_json, 'w'), indent=1, ensure_ascii=False)
