#!/usr/bin/env python3
"""Il giudice automatico delle clip generate: un voto da 0 a 100 e i motivi, per scegliere la variante migliore.

Misura i difetti che Nicola ha visto il 4/12/2026 («il muro che si sposta, cose che appaiono dal nulla»):
  - comparsa:  la parte dell'immagine che il movimento non spiega (oggetti che compaiono, mani che si sciolgono).
               Il metodo è quello di creativi/studio-social/controlla-clip.py della sessione vast.ai: si sposta il
               fotogramma prima dove il flusso ottico dice, e si guarda cosa resta diverso. Si misura di colpo (fra due
               fotogrammi vicini) e piano (contro il fotogramma di un secondo prima: un oggetto che si materializza in
               dissolvenza cambia poco a ogni passo, collaudo del 4/12). Lo sfondo che una mano scopre muovendosi, o la persona
               che entra, è roba nuova ma non è «dal nulla»: la macchia che sta quasi tutta dentro la zona mossa non conta (N3).
  - ingressi:  con la camera ferma o in avanti, qualcosa che entra dal bordo e resta (un braccio). Non si giudica se la scena
               ha persone, o se la ripresa è così piena di movimento che la camera non si può spiegare.
  - sfondo:    con la camera «ferma» o «dall-alto», lo sfondo che si muove lo stesso (il muro che si sposta): si guardano 8
               riquadri e conta il terzo più mosso, così una mano non basta ma un muro sì.
  - volti:     un volto quando la scena non prevede persone (rilevatore di OpenCV, solo volti frontali: ne perde).
  - fermo:     una clip in cui NIENTE cambia (né un movimento, né la luce): una spinta lenta, una luce che scalda o del vapore non sono ferme.
  - sfarfallio: salti di luce fra un fotogramma e l'altro.
  - sfocato:   poca nitidezza.
Il tempo, non i fotogrammi: ogni misura è tarata su un passo di 1/16 di secondo, qualunque siano i fotogrammi al secondo della clip.
Cosa NON vede: le scritte inventate, il numero degli oggetti, la fisica sbagliata ma liscia. Per quelle serve l'occhio
(o un giudice con la vista, come Gemini), e la clip vincitrice si guarda sempre a schermo intero prima del montaggio.

Uso:  python3 giudice.py clip1.mp4 [clip2.mp4 …] [--camera ferma] [--persone] [--secondi 2] [--inizio 0] [--json esito.json]
"""
import json, os, sys
from collections import deque
import numpy as np
import cv2

W, H = 288, 512  # si lavora piccolo: basta per le macchie e va veloce anche senza scheda
PASSO_S = 1 / 16  # la taratura è in TEMPO, non in fotogrammi: ogni passo di misura dura 1/16 di secondo.
# La scheda consegna a 32 fotogrammi al secondo (RIFE raddoppia i 16 di Wan): si campiona un fotogramma ogni `round(fps/16)`,
# così la stessa clip prende lo stesso voto a 16 e a 32 fps (collaudo del 4/12, N1).

PESI = {'comparsa': 3000, 'comparsa_lenta': 4500, 'ingressi': 900, 'sfondo': 400, 'volti': 25, 'fermo': 45, 'sfarfallio': 5, 'sfocato': 15, 'cornice': 1000}
SOGLIA_COMPARSA, SOGLIA_COMPARSA_LENTA = 0.008, 0.015   # quota dell'immagine; la lenta parte dall'1,5%: a 3% la clip è già sotto 60
SOGLIA_COMPARSA_LENTA_PERSONE = 0.045                  # con persone nella scena una persona che entra è roba nuova per davvero: la soglia della lenta è tripla
SOGLIA_INGRESSI, SOGLIA_SFONDO = 0.02, 0.06             # sfondo: pixel per passo da 1/16 s a 288 px di larghezza (0,06 ≈ 0,34% della larghezza al secondo)
FERMO_CAMBIO, FERMO_LUCE = 0.92, 0.8                     # «fermo» solo se niente cambia: né macchie (livelli di grigio) né la luce
CAMERE_FERME = {'ferma', 'dall-alto'}
# Con queste camere dai bordi non deve entrare niente; con le panoramiche e l'indietro il nuovo dai bordi è normale.
CAMERE_SENZA_INGRESSI = {'ferma', 'dall-alto', 'avanti-lento'}
COERENZA = 0.5   # quanto devono andare nello stesso verso i vettori di una macchia mossa (1 = tutti uguali)
VICINANZA = (15, 0.6)  # una macchia nuova che, allargata di 15 px, ha almeno il 60% di sé dentro la zona mossa, è scoperta e non comparsa
ERR_COLPO, ERR_LENTA = 38, 28   # livelli di grigio di differenza oltre i quali un punto è «nuovo»
SALTI_LENTA = (1.0, 1.5)        # la comparsa lenta si confronta con il fotogramma di 1 s e di 1,5 s prima


def fotogrammi(percorso, massimo=96, inizio=0.0, secondi=None):
    """I fotogrammi della clip, uno ogni 1/16 di secondo (a 32 fps: uno ogni due). Con `secondi`, solo il pezzo
    [inizio, inizio + secondi + 0,2]: il montaggio usa quello, e la coda che si butta non deve decidere il voto (G3).
    Ritorna (fotogrammi, secondi per passo, secondi di clip letti, fps)."""
    cap = cv2.VideoCapture(percorso)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 0
    fps = cap.get(cv2.CAP_PROP_FPS) or 16
    passo = max(1, int(round(fps * PASSO_S)))
    primo = max(0, int(round(inizio * fps)))
    primo -= primo % passo   # con RIFE ×2 gli originali stanno nelle posizioni pari: campionare solo gli intermedi nasconderebbe lo sfarfallio
    ultimo = int((inizio + secondi + 0.2) * fps) if secondi else (n - 1 if n else None)
    if n and ultimo is not None:
        ultimo = min(ultimo, n - 1)
    while ultimo is not None and (ultimo - primo + 1) / passo > massimo:
        passo += 1   # una clip lunghissima si guarda più a larghe maglie, ma non succede con le scene da 4 s
    out, i = [], 0
    while ultimo is None or i <= ultimo:
        ok, f = cap.read()
        if not ok:
            break
        if i >= primo and (i - primo) % passo == 0:
            out.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
        i += 1
    cap.release()
    return out, passo / fps, i / fps, fps


def _flusso(a, b):
    return cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 4, 21, 3, 7, 1.5, 0)


def _affine(fl):
    """Il movimento della camera (zoom, traslazione) fra due fotogrammi, stimato in modo robusto: chi si muove per conto
    suo (mani, braccia) non lo sposta. Matrice 3×3 che porta le coordinate del fotogramma nuovo in quelle del vecchio."""
    ys, xs = np.mgrid[8:H:12, 8:W:12]
    src = np.stack([xs.ravel(), ys.ravel()], 1).astype(np.float32)
    M, _ = cv2.estimateAffine2D(src, src + fl[ys.ravel(), xs.ravel()], method=cv2.RANSAC, ransacReprojThreshold=0.5, maxIters=400)
    if M is None:
        M = np.array([[1, 0, 0], [0, 1, 0]], np.float64)
    return np.vstack([M, [0, 0, 1]])


_volti = None


def _rilevatore_volti():
    global _volti
    if _volti is None:
        _volti = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, 'haarcascade_frontalface_default.xml'))
    return _volti


def _chi_si_muove(res, sc):
    """La zona che si muove davvero per conto suo (flusso fuori da quello della camera), allargata di qualche pixel. Si tengono
    solo le macchie dove i vettori vanno nella STESSA direzione (una mano che trasla): un riquadro che si accende produce
    flusso ai suoi bordi, ma da una parte e dall'altra in versi opposti, e non è un oggetto che si sposta."""
    mag = np.linalg.norm(res, axis=2)
    n, lab, stat, _ = cv2.connectedComponentsWithStats((mag > 1.2 * sc).astype(np.uint8))
    l = lab.ravel()
    sx = np.bincount(l, weights=res[..., 0].ravel(), minlength=n)
    sy = np.bincount(l, weights=res[..., 1].ravel(), minlength=n)
    sm = np.bincount(l, weights=mag.ravel(), minlength=n)
    tieni = (np.hypot(sx, sy) / np.maximum(sm, 1e-6) > COERENZA) & (stat[:, cv2.CC_STAT_AREA] >= 12)
    tieni[0] = False
    return cv2.dilate(tieni[lab].astype(np.uint8), np.ones((9, 9), np.uint8))


def _macchie(maschera, bordo=2):
    """Le macchie di una maschera: [(area come quota dell'immagine, tocca il bordo, mappa delle etichette, indice)]."""
    n, lab, stat, _ = cv2.connectedComponentsWithStats(maschera)
    res = []
    for j in range(1, n):
        x, y, w, h, area = stat[j]
        res.append((area / (W * H), x <= bordo or y <= bordo or x + w >= W - bordo or y + h >= H - bordo, j))
    return res, lab


def _vicina_a(lab, j, area_px, mosso, dil=None, quota=None):
    """Vero se la macchia j confina con la zona che si è mossa (una mano che scopre lo sfondo, una persona che entra):
    il nuovo che sbuca accanto a qualcosa che si muove è scoperto, non è comparso dal nulla (N3)."""
    dil, quota = dil or VICINANZA[0], quota or VICINANZA[1]
    comp = (lab == j).astype(np.uint8)
    return float((cv2.dilate(comp, np.ones((dil, dil), np.uint8)) * mosso).sum()) >= quota * area_px


def misura(percorso, inizio=0.0, secondi=None):
    fs, dt, letti, fps = fotogrammi(percorso, inizio=inizio, secondi=secondi)
    if len(fs) < 4:
        return {'errore': f'troppo pochi fotogrammi ({len(fs)})', 'durata_clip': round(letti, 2), 'fps': fps}
    sc = dt / PASSO_S   # 1 se il passo è 1/16 s: le misure «per passo» si riportano a questa scala
    grigi = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in fs]
    griglia = np.dstack(np.meshgrid(np.arange(W), np.arange(H))).astype(np.float32)
    punti = griglia.reshape(-1, 2).T
    interno = np.zeros((H, W), np.uint8); interno[10:-10, 10:-10] = 1
    anello = np.zeros((H, W), bool); anello[:40, :] = anello[-40:, :] = True; anello[:, :30] = anello[:, -30:] = True
    n = len(fs)
    salti = sorted({max(2, int(round(t / dt))) for t in SALTI_LENTA})
    flussi, M = [None], [None]
    aree, anelli_mossi, celle_t, luci, lenta, ingressi = [], [], [], [], [], []
    sospetti = []
    mosso_tot = np.zeros((H, W), np.uint8)       # tutto ciò che si è mosso per conto suo, dall'inizio
    recenti = deque(maxlen=max(2, int(round(0.5 / dt))))  # e negli ultimi mezzi secondi
    for k in range(1, n):
        prec, cur = fs[k - 1], fs[k]
        fl = _flusso(grigi[k], grigi[k - 1])
        flussi.append(fl); M.append(_affine(fl))
        # chi si muove per conto suo: quanto il flusso si scosta da quello della camera
        previsto = (M[k][:2, :2] @ punti + M[k][:2, 2:3]).T.reshape(H, W, 2) - griglia
        mosso = _chi_si_muove(fl - previsto, sc)
        prima = np.maximum.reduce(list(recenti)) if recenti else np.zeros((H, W), np.uint8)
        recenti.append(mosso)
        mosso_tot |= mosso
        # di colpo: la parte di cur che il flusso non spiega. Quella accanto a qualcosa che si muoveva appena prima non conta.
        mappa = griglia + fl
        rif = cv2.remap(prec, mappa[..., 0], mappa[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        err = cv2.GaussianBlur(cv2.absdiff(cur, rif).max(axis=2).astype(np.float32), (9, 9), 0)
        nuovo = cv2.morphologyEx((err > ERR_COLPO).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) * interno
        area = float(nuovo.mean())
        if prima.any() and area > 0:
            macchie, lab = _macchie(nuovo.astype(np.uint8), bordo=-1)
            area = sum(a for a, _, j in macchie if not _vicina_a(lab, j, a * W * H, prima))
        aree.append(area)
        # lo sfondo si giudica dove c'è disegno, in 8 riquadri: se ne muove solo uno è un soggetto, se ne muovono tre è il muro
        mag = np.linalg.norm(fl, axis=2)
        gx = cv2.Sobel(grigi[k - 1], cv2.CV_32F, 1, 0); gy = cv2.Sobel(grigi[k - 1], cv2.CV_32F, 0, 1)
        disegno = np.sqrt(gx * gx + gy * gy) > 40
        riga = []
        for r in range(4):
            for c in range(2):
                m = disegno[r * 128:(r + 1) * 128, c * 144:(c + 1) * 144]
                riga.append(float(np.median(mag[r * 128:(r + 1) * 128, c * 144:(c + 1) * 144][m])) / sc if m.sum() > 80 else float('nan'))
        celle_t.append(riga)
        anelli_mossi.append(float((mag[anello] > 1.0 * sc).mean()))   # quanta parte della cornice si muove davvero (più di un pixel per passo)
        luci.append(float(grigi[k].mean()))
        # La comparsa lenta (G2): un oggetto che si materializza in dissolvenza cambia di poco fra due fotogrammi vicini.
        # Si confronta cur con il fotogramma di 1 s e di 1,5 s prima, riallineato a catena coi flussi già misurati. Conta
        # la macchia nuova PIÙ GRANDE, piena, nell'interno, e NON accanto a qualcosa che si muove (N3: la mano che scopre lo sfondo).
        for salto in salti:
            if k < salto:
                continue
            mp = griglia + flussi[k]
            for j in range(k - 1, k - salto, -1):
                mp = mp + cv2.remap(flussi[j], mp[..., 0], mp[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            rif = cv2.remap(fs[k - salto], mp[..., 0], mp[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            e = cv2.GaussianBlur(cv2.absdiff(cur, rif).max(axis=2).astype(np.float32), (9, 9), 0)
            nu = cv2.morphologyEx((e > ERR_LENTA).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
            visto = ((mp[..., 0] >= 0) & (mp[..., 0] <= W - 1) & (mp[..., 1] >= 0) & (mp[..., 1] <= H - 1)).astype(np.uint8)
            m = (nu * cv2.erode(visto, np.ones((15, 15), np.uint8)) * interno).astype(np.uint8)
            migliore = 0.0
            macchie, lab = _macchie(m)
            for a, tocca, j in macchie:
                if not tocca and a > migliore and not _vicina_a(lab, j, a * W * H, mosso_tot):
                    migliore = a
            lenta.append(migliore)
        # Cosa entra dai bordi (N4): il nuovo rispetto al primo fotogramma (riallineato col movimento della camera) che tocca il
        # bordo ed è stato attraversato da qualcosa che si muoveva: un braccio che entra e resta. Vale solo se la camera si spiega
        # bene (poca roba si muove per conto suo): con riprese vere piene di movimento il modello della camera non regge.
        if k >= 6:
            T = M[1]
            for q in range(2, k + 1):
                T = T @ M[q]
            r0 = cv2.warpAffine(fs[0], T[:2], (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT)
            ok0 = cv2.erode((cv2.warpAffine(np.ones((H, W), np.uint8) * 255, T[:2], (W, H), flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP) > 0).astype(np.uint8), np.ones((15, 15), np.uint8))
            e0 = cv2.GaussianBlur(cv2.absdiff(cur, r0).max(axis=2).astype(np.float32), (9, 9), 0)
            n0 = cv2.morphologyEx((e0 > ERR_LENTA).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
            macchie, _ = _macchie((n0 * ok0 * mosso_tot).astype(np.uint8))
            ingressi.append(max([a for a, tocca, _ in macchie if tocca and a > 0.004] or [0.0]))
    # fermo (N2): niente cambia. Non la media del flusso (una spinta lenta o un soggetto piccolo la lasciano a zero) ma quanto
    # una macchia qualunque dell'immagine si scosta dal primo fotogramma, sfocando forte perché la grana non conti.
    g0 = cv2.GaussianBlur(grigi[0].astype(np.float32), (0, 0), 6)
    cambio = max(float(np.percentile(np.abs(cv2.GaussianBlur(g.astype(np.float32), (0, 0), 6) - g0), 99.5)) for g in grigi[1:])
    luce_delta = max(abs(l - float(grigi[0].mean())) for l in luci)
    d = np.diff(luci)
    sfarf = float(np.percentile(np.abs(np.diff(d)) / 2, 75)) if len(d) > 2 else 0.0   # luce che sale e scende, non una rampa
    ct = np.array(celle_t)
    celle = sorted([float(np.nanpercentile(ct[:, i], 30)) for i in range(8) if np.isfinite(ct[:, i]).sum() > 3], reverse=True)
    sfondo = celle[2] if len(celle) >= 3 else (celle[-1] if celle else 0.0)
    rilev = _rilevatore_volti()
    volti = 0
    for g in grigi[::max(1, len(grigi) // 8)]:
        volti += len(rilev.detectMultiScale(g, scaleFactor=1.1, minNeighbors=6, minSize=(28, 28)))
    nitidezza = float(np.median([cv2.Laplacian(g, cv2.CV_64F).var() for g in grigi]))
    aree = np.array(aree)
    base = float(np.median(aree))
    return {
        'fotogrammi': len(fs), 'fps': round(fps, 2), 'durata_clip': round(letti, 2),
        'comparsa': round(float(np.max(aree) - base), 4),   # il picco sopra il solito di questa clip
        'comparsa_lenta': round(float(max(lenta or [0.0])), 4),
        'secondi_guardati': round(len(fs) * dt, 2),
        'ingressi': round(float(max(ingressi or [0.0])), 4),
        'ingressi_affidabili': bool(mosso_tot.mean() < 0.30),
        'cornice_mossa': round(float(np.max(anelli_mossi) - np.median(anelli_mossi)), 4),
        'sfondo': round(sfondo, 3),                          # pixel per passo da 1/16 s, a 288 px di larghezza
        'cambio': round(cambio, 2), 'luce_delta': round(luce_delta, 2),
        'sfarfallio': round(sfarf, 2),
        'volti': int(volti),
        'nitidezza': round(nitidezza, 1),
        'secondi_sospetti': [round(inizio + float(i + 1) * dt, 2) for i in np.where(aree > max(0.004, base * 4))[0][:10]],
    }


def giudica(percorso, camera='ferma', persone=False, secondi=None, inizio=0.0):
    """Il voto di una clip. Con `secondi` (e `inizio`) si guarda solo il pezzo che andrà nel reel: se la clip è più corta
    di così il voto è 0 (S12/N9: il montaggio chiederebbe un pezzo che non c'è)."""
    giudicato = {'inizio': float(inizio), 'secondi': float(secondi) if secondi else None}
    try:
        m = misura(percorso, inizio=inizio, secondi=secondi)
    except Exception as e:  # un file rotto non ferma il giudizio delle altre varianti: prende 0
        m = {'errore': f'la clip non si legge ({e})'}
    if 'errore' not in m and secondi and m['durata_clip'] + 1.5 / m['fps'] < inizio + secondi:
        m = {**m, 'errore': f"la clip dura {m['durata_clip']:.2f} s, ma il reel ne usa {inizio + secondi:.2f} (da {inizio:g} per {secondi:g}): il giudice non ha visto il pezzo che serve"}
    if 'errore' in m:
        return {'voto': 0, 'motivi': [m['errore']], 'misure': m, 'giudicato': giudicato}
    pen, motivi = {}, []
    # di colpo: il picco sopra il solito oltre lo 0,8% dell'immagine; piano: una macchia sola oltre l'1,5% in 1-1,5 s
    # (dal 2,4% in su la clip scende sotto 60 da sola)
    p_colpo = (m['comparsa'] - SOGLIA_COMPARSA) * PESI['comparsa'] if m['comparsa'] > SOGLIA_COMPARSA else 0
    soglia_lenta = SOGLIA_COMPARSA_LENTA_PERSONE if persone else SOGLIA_COMPARSA_LENTA
    p_piano = (m['comparsa_lenta'] - soglia_lenta) * PESI['comparsa_lenta'] if m['comparsa_lenta'] > soglia_lenta else 0
    if p_colpo or p_piano:
        pen['comparsa'] = max(p_colpo, p_piano)
        if p_colpo >= p_piano:
            motivi.append(f"qualcosa compare o si deforma ({m['comparsa'] * 100:.1f}% dell'immagine)")
        else:
            motivi.append(f"qualcosa compare piano, in dissolvenza ({m['comparsa_lenta'] * 100:.1f}% dell'immagine)")
    if camera in CAMERE_FERME and m['cornice_mossa'] > 0.02:
        pen['cornice'] = (m['cornice_mossa'] - 0.02) * PESI['cornice']; motivi.append(f"a camera ferma qualcosa si muove sul bordo ({m['cornice_mossa'] * 100:.0f}% della cornice)")
    # con persone riconoscibili nella scena una persona può entrare dal bordo: l'ingresso non si giudica
    if camera in CAMERE_SENZA_INGRESSI and not persone and m['ingressi_affidabili'] and m['ingressi'] > SOGLIA_INGRESSI:
        pen['ingressi'] = (m['ingressi'] - SOGLIA_INGRESSI) * PESI['ingressi']; motivi.append(f"qualcosa entra dal bordo e resta ({m['ingressi'] * 100:.1f}% dell'immagine: braccia, oggetti)")
    if camera in CAMERE_FERME and m['sfondo'] > SOGLIA_SFONDO:
        pen['sfondo'] = (m['sfondo'] - SOGLIA_SFONDO) * PESI['sfondo']; motivi.append(f"la camera doveva stare ferma ma lo sfondo si muove ({m['sfondo']:.2f} px ogni 1/16 s)")
    if not persone and m['volti'] > 0:
        pen['volti'] = min(3, m['volti']) * PESI['volti']; motivi.append(f"{m['volti']} volti trovati in una scena senza persone")
    if m['cambio'] < FERMO_CAMBIO and m['luce_delta'] < FERMO_LUCE:  # da sola basta a mandarla sotto la soglia: una clip ferma non è una clip (G15)
        pen['fermo'] = PESI['fermo']; motivi.append('la clip è quasi immobile: niente cambia, né un movimento né la luce')
    if m['sfarfallio'] > 4:
        pen['sfarfallio'] = (m['sfarfallio'] - 4) * PESI['sfarfallio']; motivi.append('la luce salta fra un fotogramma e l\'altro')
    if m['nitidezza'] < 40:
        pen['sfocato'] = PESI['sfocato']; motivi.append('immagine poco nitida')
    voto = max(0, round(100 - sum(min(60, p) for p in pen.values())))
    return {'voto': voto, 'motivi': motivi or ['nessun difetto misurabile'], 'penalita': {k: round(v, 1) for k, v in pen.items()}, 'misure': m, 'giudicato': giudicato}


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
