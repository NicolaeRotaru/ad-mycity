#!/usr/bin/env python3
"""Il giudice automatico delle clip generate: un voto da 0 a 100 e i motivi, per scegliere la variante migliore.

Misura i difetti che Nicola ha visto il 4/12/2026 («il muro che si sposta, cose che appaiono dal nulla»):
  - comparsa:  la parte dell'immagine che il movimento non spiega (oggetti che compaiono, mani che si sciolgono).
               Il metodo è quello di creativi/studio-social/controlla-clip.py della sessione vast.ai: si sposta il
               fotogramma prima dove il flusso ottico dice, e si guarda cosa resta diverso.
  - dai_bordi: le macchie non spiegate che toccano il bordo (braccia che entrano dai lati).
  - sfondo:    con la camera «ferma» o «dall-alto», lo sfondo che si muove lo stesso (il muro che si sposta).
  - volti:     un volto quando la scena non prevede persone (rilevatore di OpenCV, solo volti frontali: ne perde).
  - fermo:     una clip quasi immobile (l'acceleratore a 4 passi a volte toglie il movimento).
  - sfarfallio: salti di luce fra un fotogramma e l'altro.
  - sfocato:   poca nitidezza.
Cosa NON vede: le scritte inventate, il numero degli oggetti, la fisica sbagliata ma liscia. Per quelle serve l'occhio
(o un giudice con la vista, come Gemini), e la clip vincitrice si guarda sempre a schermo intero prima del montaggio.

Uso:  python3 giudice.py clip1.mp4 [clip2.mp4 …] [--camera ferma] [--persone] [--json esito.json]
"""
import json, os, sys
import numpy as np
import cv2

W, H = 288, 512  # si lavora piccolo: basta per le macchie e va veloce anche senza scheda

PESI = {'comparsa': 1500, 'dai_bordi': 400, 'sfondo': 12, 'volti': 25, 'fermo': 20, 'sfarfallio': 2.5, 'sfocato': 15}
CAMERE_FERME = {'ferma', 'dall-alto'}
# Con queste camere dai bordi non deve entrare niente; con le panoramiche e l'indietro il nuovo dai bordi è normale.
CAMERE_SENZA_INGRESSI = {'ferma', 'dall-alto', 'avanti-lento'}


def fotogrammi(percorso, massimo=48):
    cap = cv2.VideoCapture(percorso)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 0
    fps = cap.get(cv2.CAP_PROP_FPS) or 16
    passo = max(1, n // massimo) if n else 1
    out, i = [], 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        if i % passo == 0:
            out.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
        i += 1
    cap.release()
    return out, passo / fps


def _flusso(a, b):
    return cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 4, 21, 3, 7, 1.5, 0)


_volti = None


def _rilevatore_volti():
    global _volti
    if _volti is None:
        _volti = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, 'haarcascade_frontalface_default.xml'))
    return _volti


def misura(percorso):
    fs, secondi_per_passo = fotogrammi(percorso)
    if len(fs) < 4:
        return {'errore': f'troppo pochi fotogrammi ({len(fs)})'}
    grigi = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in fs]
    griglia = np.dstack(np.meshgrid(np.arange(W), np.arange(H))).astype(np.float32)
    interno = np.zeros((H, W), np.uint8); interno[10:-10, 10:-10] = 1
    anello = np.zeros((H, W), bool); anello[:40, :] = anello[-40:, :] = True; anello[:, :30] = anello[:, -30:] = True
    aree, bordi, sfondi, moti, luci, anelli_mossi = [], [], [], [], [], []
    for k in range(1, len(fs)):
        prec, cur = fs[k - 1], fs[k]
        fl = _flusso(grigi[k], grigi[k - 1])
        mappa = griglia + fl
        rif = cv2.remap(prec, mappa[..., 0], mappa[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        err = cv2.GaussianBlur(cv2.absdiff(cur, rif).max(axis=2).astype(np.float32), (9, 9), 0)
        nuovo = cv2.morphologyEx((err > 38).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        aree.append(float((nuovo * interno).mean()))
        n, etichette, stat, _ = cv2.connectedComponentsWithStats(nuovo)
        tocca = 0
        for j in range(1, n):
            x, y, w, h, area = stat[j]
            if area > 0.004 * W * H and (x <= 2 or y <= 2 or x + w >= W - 2 or y + h >= H - 2):
                tocca += area
        bordi.append(tocca / (W * H))
        mag = np.linalg.norm(fl, axis=2)
        # lo sfondo si giudica dove c'è disegno: nelle zone piatte il flusso è sempre zero e non dice niente
        gx = cv2.Sobel(grigi[k - 1], cv2.CV_32F, 1, 0); gy = cv2.Sobel(grigi[k - 1], cv2.CV_32F, 0, 1)
        disegno = np.sqrt(gx * gx + gy * gy) > 40
        zona = disegno & anello if (disegno & anello).sum() > 200 else disegno
        sfondi.append(float(np.median(mag[zona])) if zona.sum() > 50 else 0.0)
        # quanta parte della cornice si muove davvero (più di un pixel): a camera ferma, è qualcosa che entra
        anelli_mossi.append(float((mag[anello] > 1.0).mean()))
        moti.append(float(mag.mean()))
        luci.append(abs(float(grigi[k].mean()) - float(grigi[k - 1].mean())))
    rilev = _rilevatore_volti()
    volti = 0
    for g in grigi[::max(1, len(grigi) // 8)]:
        volti += len(rilev.detectMultiScale(g, scaleFactor=1.1, minNeighbors=6, minSize=(28, 28)))
    nitidezza = float(np.median([cv2.Laplacian(g, cv2.CV_64F).var() for g in grigi]))
    aree = np.array(aree)
    base = float(np.median(aree))
    return {
        'fotogrammi': len(fs),
        'comparsa': round(float(np.max(aree) - base), 4),   # il picco sopra il solito di questa clip
        'dai_bordi': round(float(np.sum(bordi)), 4),       # tutto quello che è entrato dai bordi, sommato sulla clip
        'cornice_mossa': round(float(np.max(anelli_mossi) - np.median(anelli_mossi)), 4),
        'sfondo': round(float(np.median(sfondi)), 3),      # pixel per fotogramma (a 288×512)
        'movimento': round(float(np.median(moti)), 3),
        'sfarfallio': round(float(np.percentile(luci, 95)), 2),
        'volti': int(volti),
        'nitidezza': round(nitidezza, 1),
        'secondi_sospetti': [round(float(i + 1) * secondi_per_passo, 2) for i in np.where(aree > max(0.004, base * 4))[0][:10]],
    }


def giudica(percorso, camera='ferma', persone=False):
    m = misura(percorso)
    if 'errore' in m:
        return {'voto': 0, 'motivi': [m['errore']], 'misure': m}
    pen, motivi = {}, []
    if m['comparsa'] > 0.008:
        pen['comparsa'] = (m['comparsa'] - 0.008) * PESI['comparsa']; motivi.append(f"qualcosa compare o si deforma ({m['comparsa'] * 100:.1f}% dell'immagine)")
    if camera in CAMERE_FERME and m['cornice_mossa'] > 0.02:
        pen['cornice'] = (m['cornice_mossa'] - 0.02) * 1000; motivi.append(f"a camera ferma qualcosa si muove sul bordo ({m['cornice_mossa'] * 100:.0f}% della cornice)")
    if camera in CAMERE_SENZA_INGRESSI and m['dai_bordi'] > 0.006:
        pen['dai_bordi'] = (m['dai_bordi'] - 0.006) * PESI['dai_bordi']; motivi.append('una macchia entra dal bordo (braccia, oggetti)')
    if camera in CAMERE_FERME and m['sfondo'] > 0.35:
        pen['sfondo'] = (m['sfondo'] - 0.35) * PESI['sfondo']; motivi.append(f"la camera doveva stare ferma ma lo sfondo si muove ({m['sfondo']:.2f})")
    if not persone and m['volti'] > 0:
        pen['volti'] = min(3, m['volti']) * PESI['volti']; motivi.append(f"{m['volti']} volti trovati in una scena senza persone")
    if m['movimento'] < 0.05:
        pen['fermo'] = PESI['fermo']; motivi.append('la clip è quasi immobile')
    if m['sfarfallio'] > 6:
        pen['sfarfallio'] = (m['sfarfallio'] - 6) * PESI['sfarfallio']; motivi.append('la luce salta fra un fotogramma e l\'altro')
    if m['nitidezza'] < 40:
        pen['sfocato'] = PESI['sfocato']; motivi.append('immagine poco nitida')
    voto = max(0, round(100 - sum(min(60, p) for p in pen.values())))
    return {'voto': voto, 'motivi': motivi or ['nessun difetto misurabile'], 'penalita': {k: round(v, 1) for k, v in pen.items()}, 'misure': m}


def principale(argv):
    args = [x for x in argv if not x.startswith('--')]
    def opz(n):
        return argv[argv.index(n) + 1] if n in argv else None
    camera, uscita = opz('--camera') or 'ferma', opz('--json')
    args = [x for x in args if x not in (camera, uscita)]
    voti = []
    for p in args:
        v = giudica(p, camera=camera, persone='--persone' in argv)
        v['file'] = p
        voti.append(v)
        print(f"{v['voto']:3d}  {os.path.basename(p)}  · {'; '.join(v['motivi'])}")
    if voti:
        print(f"vince: {max(voti, key=lambda x: x['voto'])['file']}")
    if uscita:
        json.dump(voti, open(uscita, 'w'), indent=2, ensure_ascii=False)


if __name__ == '__main__':
    principale(sys.argv[1:])
