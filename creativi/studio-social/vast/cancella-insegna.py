# Toglie le scritte inventate dal pannello dell'insegna in video-ai/mc1229v-g (collaudo del 4/12, difetto grave n. 1).
# Il pannello resta, vuoto: dentro il bordo si dipinge il suo stesso colore crema (misurato fotogramma per
# fotogramma sui punti chiari), con una sfumatura dall'alto in basso e i bordi morbidi. Riquadro interpolato fra il
# primo e l'ultimo fotogramma, perché la camera si avvicina piano.
import sys, os
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
fr = sorted(f for f in os.listdir(src) if f.startswith('f') and f.endswith('.jpg'))
n = len(fr)
A = (314, 708, 467, 812)   # interno del pannello al primo fotogramma (x0, y0, x1, y1 su 1080×1920)
B = (293, 704, 448, 816)   # all'ultimo
solo = sys.argv[3:] or None
for i, f in enumerate(fr):
    if solo and f not in solo: continue
    t = i / max(1, n - 1)
    x0, y0, x1, y1 = [round(a + (b - a) * t) for a, b in zip(A, B)]
    im = Image.open(os.path.join(src, f)).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    zona = a[y0:y1, x0:x1]
    lum = zona.mean(axis=2)
    chiari = zona[lum > np.percentile(lum, 72)]
    # colore in alto e in basso (il pannello è più chiaro sopra, più scuro sotto)
    alto = np.median(chiari[: max(1, len(chiari) // 2)], axis=0); basso = np.median(chiari[len(chiari) // 2:], axis=0)
    h, w = y1 - y0, x1 - x0
    grad = np.linspace(0, 1, h)[:, None, None]
    riempi = alto[None, None, :] * (1 - grad) + basso[None, None, :] * grad
    riempi = np.repeat(riempi, w, axis=1)
    riempi += np.random.default_rng(i).normal(0, 2.0, riempi.shape)  # un filo di grana, come il resto del fotogramma
    maschera = Image.new('L', im.size, 0)
    m = np.zeros((h, w), np.uint8); m[3:-3, 3:-3] = 255
    maschera.paste(Image.fromarray(m), (x0, y0))
    maschera = maschera.filter(ImageFilter.GaussianBlur(2.2))
    pezza = Image.new('RGB', im.size); pezza.paste(Image.fromarray(np.clip(riempi, 0, 255).astype(np.uint8)), (x0, y0))
    Image.composite(pezza, im, maschera).save(os.path.join(out, f), quality=94)
print('fatti', len(solo) if solo else n)
