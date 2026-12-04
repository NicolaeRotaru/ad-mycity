#!/usr/bin/env python3
"""Il giudice automatico delle clip generate: un voto da 0 a 100 e i motivi, per scegliere la variante migliore.

Misura i difetti che Nicola ha visto il 4/12/2026 («il muro che si sposta, cose che appaiono dal nulla»):
  - comparsa:  la parte dell'immagine che il movimento non spiega (oggetti che compaiono, mani che si sciolgono).
               Il metodo è quello di creativi/studio-social/controlla-clip.py della sessione vast.ai: si sposta il
               fotogramma prima dove il flusso ottico dice, e si guarda cosa resta diverso. Si misura di colpo (fra due
               fotogrammi vicini) e piano (contro il fotogramma di un secondo prima: un oggetto che si materializza in
               dissolvenza cambia poco a ogni passo, collaudo del 4/12).
  - dai_bordi: le macchie non spiegate che toccano il bordo (braccia che entrano dai lati).
  - sfondo:    con la camera «ferma» o «dall-alto», lo sfondo che si muove lo stesso (il muro che si sposta).
  - volti:     un volto quando la scena non prevede persone (rilevatore di OpenCV, solo volti frontali: ne perde).
  - fermo:     una clip quasi immobile (l'acceleratore a 4 passi a volte toglie il movimento).
  - sfarfallio: salti di luce fra un fotogramma e l'altro.
  - sfocato:   poca nitidezza.
Cosa NON vede: le scritte inventate, il numero degli oggetti, la fisica sbagliata ma liscia. Per quelle serve l'occhio
(o un giudice con la vista, come Gemini), e la clip vincitrice si guarda sempre a schermo intero prima del montaggio.

Uso:  python3 giudice.py clip1.mp4 [clip2.mp4 …] [--camera ferma] [--persone] [--secondi 2] [--inizio 0] [--json esito.json]
"""
import json, os, sys
import numpy as np
import cv2

W, H = 288, 512  # si lavora piccolo: basta per le macchie e va veloce anche senza scheda

PESI = {'comparsa': 1500, 'comparsa_lenta': 2500, 'dai_bordi': 400, 'sfondo': 12, 'volti': 25, 'fermo': 45, 'sfarfallio': 5, 'sfocato': 15}
SOGLIA_COMPARSA, SOGLIA_COMPARSA_LENTA = 0.008, 0.03
CAMERE_FERME = {'ferma', 'dall-alto'}
# Con queste camere dai bordi non deve entrare niente; con le panoramiche e l'indietro il nuovo dai bordi è normale.
CAMERE_SENZA_INGRESSI = {'ferma', 'dall-alto', 'avanti-lento'}


def fotogrammi(percorso, massimo=48, inizio=0.0, secondi=None):
    """I fotogrammi della clip, al massimo `massimo`. Con `secondi`, solo il pezzo [inizio, inizio + secondi + 0,2]:
    il montaggio usa quello, e la coda che si butta non deve decidere il voto (collaudo del 4/12, G3)."""
    cap = cv2.VideoCapture(percorso)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 0
    fps = cap.get(cv2.CAP_PROP_FPS) or 16
    primo = max(0, int(round(inizio * fps)))
    ultimo = int((inizio + secondi + 0.2) * fps) if secondi else (n - 1 if n else None)
    if n and ultimo is not None:
        ultimo = min(ultimo, n - 1)
    quanti = (ultimo - primo + 1) if ultimo is not None else 0
    passo = max(1, quanti // massimo) if quanti > 0 else 1
    out, i = [], 0
    while ultimo is None or i <= ultimo:
        ok, f = cap.read()
        if not ok:
            break
        if i >= primo and (i - primo) % passo == 0:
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


def _area_nuova(cur, prec, fl, griglia, maschera):
    """La parte di `cur` che il movimento (il flusso `fl`, da cur a prec) non spiega, dentro `maschera`."""
    mappa = griglia + fl
    rif = cv2.remap(prec, mappa[..., 0], mappa[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    err = cv2.GaussianBlur(cv2.absdiff(cur, rif).max(axis=2).astype(np.float32), (9, 9), 0)
    nuovo = cv2.morphologyEx((err > 38).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    return nuovo, mappa


def misura(percorso, inizio=0.0, secondi=None):
    fs, secondi_per_passo = fotogrammi(percorso, inizio=inizio, secondi=secondi)
    if len(fs) < 4:
        return {'errore': f'troppo pochi fotogrammi ({len(fs)})'}
    grigi = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in fs]
    griglia = np.dstack(np.meshgrid(np.arange(W), np.arange(H))).astype(np.float32)
    interno = np.zeros((H, W), np.uint8); interno[10:-10, 10:-10] = 1
    anello = np.zeros((H, W), bool); anello[:40, :] = anello[-40:, :] = True; anello[:, :30] = anello[:, -30:] = True
    aree, bordi, sfondi, moti, luci, anelli_mossi = [], [], [], [], [], []
    flussi = [None]
    for k in range(1, len(fs)):
        prec, cur = fs[k - 1], fs[k]
        fl = _flusso(grigi[k], grigi[k - 1])
        flussi.append(fl)
        nuovo, _ = _area_nuova(cur, prec, fl, griglia, interno)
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
    # La comparsa lenta (collaudo del 4/12, G2): un oggetto che si materializza in dissolvenza cambia di poco fra due
    # fotogrammi vicini e la soglia non scatta mai. Si confronta allora ogni fotogramma con quello di un secondo prima.
    #  - Il riallineamento si fa a catena, coi flussi fra fotogrammi vicini già misurati: un flusso diretto su un secondo
    #    sbaglia nelle panoramiche veloci.
    #  - Si guarda solo dove il fotogramma di prima c'era: nelle panoramiche il nuovo che entra dal bordo è normale.
    #  - Conta la macchia nuova PIÙ GRANDE, ripulita dai fili sottili: un oggetto che compare è una macchia sola e piena,
    #    mentre gli errori di allineamento sono tante strisce sottili lungo i bordi delle cose.
    salto = max(2, int(round(1.0 / secondi_per_passo)))
    lunghe = []
    for k in range(salto, len(fs)):
        mappa = griglia + flussi[k]
        for j in range(k - 1, k - salto, -1):
            mappa = mappa + cv2.remap(flussi[j], mappa[..., 0], mappa[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        rif = cv2.remap(fs[k - salto], mappa[..., 0], mappa[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        err = cv2.GaussianBlur(cv2.absdiff(fs[k], rif).max(axis=2).astype(np.float32), (9, 9), 0)
        nuovo = cv2.morphologyEx((err > 38).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
        visto = ((mappa[..., 0] >= 0) & (mappa[..., 0] <= W - 1) & (mappa[..., 1] >= 0) & (mappa[..., 1] <= H - 1)).astype(np.uint8)
        macchie = (nuovo * cv2.erode(visto, np.ones((15, 15), np.uint8)) * interno).astype(np.uint8)
        n, _, stat, _ = cv2.connectedComponentsWithStats(macchie)
        lunghe.append(float(stat[1:, cv2.CC_STAT_AREA].max()) / (W * H) if n > 1 else 0.0)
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
        # la macchia nuova più grande su un secondo: niente mediana, perché una dissolvenza lunga occupa metà della clip
        'comparsa_lenta': round(float(np.max(lunghe)), 4) if lunghe else 0.0,
        'secondi_guardati': round(len(fs) * secondi_per_passo, 2),
        'dai_bordi': round(float(np.sum(bordi)), 4),       # tutto quello che è entrato dai bordi, sommato sulla clip
        'cornice_mossa': round(float(np.max(anelli_mossi) - np.median(anelli_mossi)), 4),
        'sfondo': round(float(np.median(sfondi)), 3),      # pixel per fotogramma (a 288×512)
        'movimento': round(float(np.median(moti)), 3),
        'sfarfallio': round(float(np.percentile(luci, 95)), 2),
        'volti': int(volti),
        'nitidezza': round(nitidezza, 1),
        'secondi_sospetti': [round(inizio + float(i + 1) * secondi_per_passo, 2) for i in np.where(aree > max(0.004, base * 4))[0][:10]],
    }


def giudica(percorso, camera='ferma', persone=False, secondi=None, inizio=0.0):
    """Il voto di una clip. Con `secondi` (e `inizio`) si guarda solo il pezzo che andrà nel reel."""
    try:
        m = misura(percorso, inizio=inizio, secondi=secondi)
    except Exception as e:  # un file rotto non ferma il giudizio delle altre varianti: prende 0
        m = {'errore': f'la clip non si legge ({e})'}
    if 'errore' in m:
        return {'voto': 0, 'motivi': [m['errore']], 'misure': m}
    pen, motivi = {}, []
    # di colpo: il picco sopra il solito oltre lo 0,8% dell'immagine; piano: una macchia sola oltre il 3% in un secondo
    # (dal 4,6% in su basta da sola a bocciare la clip)
    p_colpo = (m['comparsa'] - SOGLIA_COMPARSA) * PESI['comparsa'] if m['comparsa'] > SOGLIA_COMPARSA else 0
    p_piano = (m['comparsa_lenta'] - SOGLIA_COMPARSA_LENTA) * PESI['comparsa_lenta'] if m['comparsa_lenta'] > SOGLIA_COMPARSA_LENTA else 0
    if p_colpo or p_piano:
        pen['comparsa'] = max(p_colpo, p_piano)
        if p_colpo >= p_piano:
            motivi.append(f"qualcosa compare o si deforma ({m['comparsa'] * 100:.1f}% dell'immagine)")
        else:
            motivi.append(f"qualcosa compare piano, in dissolvenza ({m['comparsa_lenta'] * 100:.1f}% dell'immagine in un secondo)")
    if camera in CAMERE_FERME and m['cornice_mossa'] > 0.02:
        pen['cornice'] = (m['cornice_mossa'] - 0.02) * 1000; motivi.append(f"a camera ferma qualcosa si muove sul bordo ({m['cornice_mossa'] * 100:.0f}% della cornice)")
    if camera in CAMERE_SENZA_INGRESSI and m['dai_bordi'] > 0.006:
        pen['dai_bordi'] = (m['dai_bordi'] - 0.006) * PESI['dai_bordi']; motivi.append('una macchia entra dal bordo (braccia, oggetti)')
    if camera in CAMERE_FERME and m['sfondo'] > 0.35:
        pen['sfondo'] = (m['sfondo'] - 0.35) * PESI['sfondo']; motivi.append(f"la camera doveva stare ferma ma lo sfondo si muove ({m['sfondo']:.2f})")
    if not persone and m['volti'] > 0:
        pen['volti'] = min(3, m['volti']) * PESI['volti']; motivi.append(f"{m['volti']} volti trovati in una scena senza persone")
    if m['movimento'] < 0.05:  # da sola basta a mandarla sotto la soglia: una clip ferma non è una clip (G15)
        pen['fermo'] = PESI['fermo']; motivi.append('la clip è quasi immobile')
    if m['sfarfallio'] > 4:
        pen['sfarfallio'] = (m['sfarfallio'] - 4) * PESI['sfarfallio']; motivi.append('la luce salta fra un fotogramma e l\'altro')
    if m['nitidezza'] < 40:
        pen['sfocato'] = PESI['sfocato']; motivi.append('immagine poco nitida')
    voto = max(0, round(100 - sum(min(60, p) for p in pen.values())))
    return {'voto': voto, 'motivi': motivi or ['nessun difetto misurabile'], 'penalita': {k: round(v, 1) for k, v in pen.items()}, 'misure': m}


def principale(argv):
    args = [x for x in argv if not x.startswith('--')]
    def opz(n):
        return argv[argv.index(n) + 1] if n in argv else None
    camera, uscita, secondi, inizio = opz('--camera') or 'ferma', opz('--json'), opz('--secondi'), opz('--inizio')
    args = [x for x in args if x not in (camera, uscita, secondi, inizio)]
    voti = []
    for p in args:
        v = giudica(p, camera=camera, persone='--persone' in argv, secondi=float(secondi) if secondi else None, inizio=float(inizio or 0))
        v['file'] = p
        voti.append(v)
        print(f"{v['voto']:3d}  {os.path.basename(p)}  · {'; '.join(v['motivi'])}")
    if voti:
        print(f"vince: {max(voti, key=lambda x: x['voto'])['file']}")
    if uscita:
        json.dump(voti, open(uscita, 'w'), indent=2, ensure_ascii=False)


if __name__ == '__main__':
    principale(sys.argv[1:])
