# Prepara la voce «parlata» dei video (standard firmato da Nicola il 5/12/2026 07:41: ElevenLabs v3 voce A, testo scritto come si parla,
# letto tutto d'un fiato, poi questo programma). Parte da una registrazione in una tirata sola e:
#   1. trova da solo dove comincia e finisce ogni frase del copione, lungo le pause vere (5/12/2026 17:30: prima i secondi erano
#      misurati a mano per una sola registrazione); può togliere frasi intere lungo le pause, mai dentro le parole, mai accelerando;
#   2. accorcia le pause troppo lunghe tenendo l'inizio e la fine di ognuna, così i respiri restano;
#   3. dà squillo alla voce (presenza a 3 kHz, niente tagli agli acuti) e la mette in una stanza piccola e vicina (riverbero leggero).
#      5/12/2026 sera: prima scaldava il timbro tagliando gli acuti, e Nicola la sentiva «anestetizzata» (riunione-frasi-2/voce.md: −1,6 dB di presenza).
#   4. scrive un referto «prosodia» e FRENA se la rifinitura toglie presenza (sotto).
# Scrive intera.mp3 e battute.json (dove comincia ogni frase nel nuovo tempo: il montaggio aggancia lì le inquadrature).
#
# PERCHÉ ESISTE IL FRENO (lezione L-2026-1205-03). Il 5/12 alle 19:18 Nicola ha detto che la voce «sembra anestetizzata». Il direttore
# della voce ha misurato che la rifinitura di allora (+1,5 dB a 210 Hz, −1 dB a 3,5 kHz, −2 dB sopra 8 kHz) toglieva 1,6 dB nella
# banda della presenza: l'avevo scritta per scaldare il timbro e nessun numero diceva cosa toglieva.
# COSA CONTROLLA. Il referto «prosodia» dentro battute.json, con tre misure:
#   (a) presenza: quota dell'energia fra 2 e 4 kHz sul totale della voce (70 Hz-14 kHz), voce rifinita contro presa grezza (le
#       stesse parole già cucite, prima di stanza e filtro: la presa intera ha tre frasi in più e darebbe un altro spettro).
#       Se la rifinitura la abbassa di oltre 0,5 dB è ROSSO: il programma esce 1. È il freno vero. La soglia 0,5 dB è quella della
#       lezione, non una taratura. Misurate il 5/12 sera sulla voce F (F-donna-parlato.mp3 + copione-F.json): la rifinitura di oggi
#       +1,07 dB, quella vecchia −1,54 dB (il direttore della voce, su 2-5 kHz: −1,6). Sulle prese finte della prova: rumore rosa
#       +1,11 / −0,74, voce finta +0,82 / −1,69. Il margine più stretto è il rosa con la catena vecchia: 0,24 dB oltre la soglia.
#       Gli acuti (collaudo del 5/12 sera, V9): la stessa misura sulla banda 4-10 kHz, ROSSA se la rifinitura la abbassa di oltre
#       1 dB. «Scaldare» tagliando gli acuti è la mossa più naturale, e la catena del 5/12 tagliava −2 dB sopra 8 kHz. Soglia tarata
#       sulla voce F col modello della catena (che coincide con ffmpeg): rifinitura di oggi −0,21 dB (margine 0,79), catena vecchia
#       −1,81, un highshelf −2 dB a 8 kHz −1,01, un lowpass a 5 kHz −6,21. Una voce sola: la soglia va riguardata alla prima presa nuova.
#   (b) velocità: il rapporto fra la frase lunga (almeno 9 sillabe) più veloce e la più lenta, in sillabe al secondo;
#   (c) tono: quanto scende il tono mediano della seconda metà rispetto alla prima, in semitoni (tono.py).
#   (b) e (c) sono SOLO AVVISI: la presa di oggi aveva le frasi lunghe fra 5 e 6,75 sillabe al secondo e un calo di 1,4 semitoni,
#   ma le soglie vanno tarate sulle tre prove di voce prima di bloccare qualcosa.
# Il calcolo di (a) è puro (presenza(), quota_banda_db(), risposta_catena_db(): solo libreria standard, niente ElevenLabs, niente
# numpy, niente ffmpeg) e lo prova cervello/test/voce-presenza.test.mjs. La catena di ffmpeg sta in CATENA_RIFINITURA, una volta sola.
#
# Uso: python3 -I parlato.py <registrazione.mp3> <cartella di uscita> <copione.json>
#      python3 -I parlato.py --catena      → stampa CATENA_RIFINITURA (prova-voce.sh la prende da qui: una fonte sola)
# copione.json: {"frasi": [...], "via": [frasi da togliere], "pausa": {frase: secondi dopo}, "pausa_base": 0.30,
#                "punti": {"parole dentro una frase": "frase"}, "origine": "testo per battute.json",
#                "confini": [[inizio, fine] per ogni frase, secondi della presa grezza] (facoltativo: salta la divisione per sillabe)}
# Exit: 0 = voce pronta e presenza tenuta (intera.mp3 + battute.json)
#       1 = ROSSO, la rifinitura toglie presenza: i file escono come intera-presenza-persa.mp3 e battute-presenza-persa.json,
#           così il montaggio non li prende al posto di quelli buoni (e un intera.mp3 buono già nella cartella resta com'era)
#       2 = non ho potuto: manca numpy o ffmpeg, la presa o la cartella non ci sono, il copione non si legge o ha pause che non
#           sono secondi ≥ 0, la registrazione non ha le pause fra le frasi del copione, ffmpeg si ferma, o la presenza non si
#           misura (file con -non-misurata nel nome). Non misurato non è verde, e non è nemmeno «presenza persa».
import importlib.util, json, math, os, re, shutil, subprocess, sys

SR = 44100
QUI = os.path.dirname(os.path.abspath(__file__))
# timbro: bassi medi +1 dB, presenza +2 dB a 3 kHz (squillo), acuti lasciati come sono. Niente compressore: provato, schiaccia gli accenti (da 7,4 a 4,8 dB).
CATENA_RIFINITURA = 'highpass=f=70,equalizer=f=210:t=q:w=0.9:g=1,equalizer=f=3000:t=q:w=1.2:g=2'
BANDA_PRESENZA = (2000.0, 4000.0)
BANDA_VOCE = (70.0, 14000.0)
SOGLIA_PRESENZA_DB = -0.5  # rosso se la rifinitura abbassa la banda della presenza di oltre 0,5 dB
BANDA_ACUTI = (4000.0, 10000.0)
SOGLIA_ACUTI_DB = -1.0     # rosso se la rifinitura abbassa gli acuti di oltre 1 dB (tarata sulla voce F, vedi sopra)
FRASE_LUNGA = 9            # sillabe: con 9 la presa F del 4/12 ha le 10 frasi lunghe contate dal direttore della voce
STANZA_DB = -24            # bagnato della stanza (era −19: più vicina)


def sillabe(t):
    t = t.lower().replace('mycity', 'maisiti')
    return max(1, len(re.findall(r'[aeiouàèéìòóù]+', t)))


# ——— calcolo puro: solo libreria standard, gira anche dove non ci sono numpy né ffmpeg ———

def quota_banda_db(potenze, freq, banda=BANDA_PRESENZA, voce=BANDA_VOCE):
    """Quanta energia sta nella banda rispetto a tutta la voce, in dB (−16 vuol dire un quarantesimo). None se non c'è energia."""
    b = sum(p for p, f in zip(potenze, freq) if banda[0] <= f < banda[1])
    t = sum(p for p, f in zip(potenze, freq) if voce[0] <= f < voce[1])
    if not (b > 0 and t > 0):
        return None
    return 10 * math.log10(b / t)


def confronto_banda(potenze_grezza, potenze_rifinita, freq, banda, soglia):
    """Quota di una banda nella voce rifinita contro la presa grezza, in dB: rosso se scende più della soglia."""
    g = quota_banda_db(potenze_grezza, freq, banda)
    r = quota_banda_db(potenze_rifinita, freq, banda)
    base = {'banda_hz': list(banda), 'rispetto_a_hz': list(BANDA_VOCE), 'soglia_db': soglia}
    if g is None or r is None:
        return {**base, 'verdetto': 'non misurata', 'perche': 'nessuna energia nella banda o nella voce'}
    delta = r - g
    return {**base, 'grezza_db': round(g, 2), 'rifinita_db': round(r, 2), 'delta_db': round(delta, 2),
            'verdetto': 'rosso' if delta < soglia else 'verde'}


def presenza(potenze_grezza, potenze_rifinita, freq, soglia=SOGLIA_PRESENZA_DB, soglia_acuti=SOGLIA_ACUTI_DB):
    """(a) La rifinitura toglie presenza? Banda 2-4 kHz (i campi in cima) e acuti 4-10 kHz («acuti»).
    «verdetto» è il verdetto di tutti e due: rosso se uno dei due è rosso, «non misurata» se uno dei due non si misura."""
    p = confronto_banda(potenze_grezza, potenze_rifinita, freq, BANDA_PRESENZA, soglia)
    a = confronto_banda(potenze_grezza, potenze_rifinita, freq, BANDA_ACUTI, soglia_acuti)
    v = [p['verdetto'], a['verdetto']]
    tutto = 'non misurata' if 'non misurata' in v else 'rosso' if 'rosso' in v else 'verde'
    return {**p, 'verdetto_banda': p['verdetto'], 'acuti': a, 'verdetto': tutto}


def pause_storte(cop):
    """Le pause del copione devono essere secondi da zero in su: una pausa negativa taglia le parole (collaudo V7)."""
    ok = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and v >= 0
    storte = [f'«{k}» = {v!r}' for k, v in (cop.get('pausa') or {}).items() if not ok(v)]
    if 'pausa_base' in cop and not ok(cop['pausa_base']):
        storte.append(f"pausa_base = {cop['pausa_base']!r}")
    return storte


def rapporto_velocita(battute, minimo=FRASE_LUNGA):
    """(b) Frase lunga più veloce ÷ più lenta, in sillabe al secondo. Solo un avviso: la soglia va tarata."""
    lunghe = [(round(sillabe(b['testo']) / (b['fine'] - b['t']), 2), b['testo']) for b in battute
              if sillabe(b['testo']) >= minimo and b['fine'] > b['t']]
    ris = {'frasi_lunghe': len(lunghe), 'minimo_sillabe': minimo, 'avviso': 'solo misura: soglia da tarare sulle tre prove di voce'}
    if len(lunghe) < 2:
        return {**ris, 'rapporto': None, 'perche': 'meno di due frasi lunghe'}
    lenta, veloce = min(lunghe), max(lunghe)
    return {**ris, 'piu_lenta': {'sillabe_al_secondo': lenta[0], 'testo': lenta[1]},
            'piu_veloce': {'sillabe_al_secondo': veloce[0], 'testo': veloce[1]}, 'rapporto': round(veloce[0] / lenta[0], 3)}


def _mediana(v):
    v = sorted(v); n = len(v)
    return v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2


def calo_tono(traccia, t_meta, minimo=20):
    """(c) Di quanti semitoni scende il tono mediano della seconda metà rispetto alla prima (positivo = scende). Solo un avviso."""
    prima = [f for t, f in traccia if t < t_meta]
    seconda = [f for t, f in traccia if t >= t_meta]
    ris = {'meta_s': round(t_meta, 3), 'avviso': 'solo misura: soglia da tarare sulle tre prove di voce'}
    if len(prima) < minimo or len(seconda) < minimo:
        return {**ris, 'calo_st': None, 'perche': f'pezzi con un tono chiaro: {len(prima)} e {len(seconda)}, ne servono {minimo} per metà'}
    a, b = _mediana(prima), _mediana(seconda)
    return {**ris, 'prima_hz': round(float(a), 1), 'seconda_hz': round(float(b), 1), 'calo_st': round(float(12 * math.log2(a / b)), 2)}


_LARGHEZZA = {'h': 'h', 'hertz': 'h', 'k': 'k', 'kHz': 'k', 'o': 'o', 'octave': 'o', 'q': 'q', 'qfactor': 'q', 's': 's', 'slope': 's'}
_SOLO_VOLUME = {'loudnorm', 'volume', 'anull'}  # cambiano il volume, non il colore: guadagno piatto


def _biquad(nome, op, sr):
    """Coefficienti di un filtro di ffmpeg (af_biquads.c, formule RBJ), con i suoi valori di default. Confrontati con ffmpeg 6.1
    sulla risposta all'impulso, da 70 Hz a 14 kHz: scarto massimo 0,0000 dB per highpass, lowpass, equalizer, highshelf, lowshelf."""
    alias = {'frequency': 'f', 'gain': 'g', 'width_type': 't', 'width': 'w', 'poles': 'p'}
    op = {alias.get(k, k): v for k, v in op.items()}
    if nome not in ('highpass', 'lowpass', 'equalizer', 'highshelf', 'lowshelf'):
        # treble e bass hanno gli stessi default di highshelf e lowshelf ma, misurati su ffmpeg 6.1, un'altra curva (fino a 0,45 dB)
        raise ValueError(f'filtro che non so modellare: {nome}')
    shelf = nome in ('highshelf', 'lowshelf')
    f0 = float(op.get('f', {'highpass': 3000, 'lowpass': 500, 'highshelf': 3000, 'lowshelf': 100}.get(nome, 0)))
    g = float(op.get('g', 0))
    t = _LARGHEZZA.get(op.get('t', 'q'))
    w = float(op.get('w', 0.5 if shelf else (0.707 if nome in ('highpass', 'lowpass') else 1)))
    if int(float(op.get('p', 2))) != 2:
        raise ValueError(f'{nome}: so modellare solo i filtri a 2 poli')
    if not (0 < f0 < sr / 2) or t is None:
        raise ValueError(f'{nome}: frequenza o larghezza che non so leggere ({op})')
    A = 10 ** (g / 40); w0 = 2 * math.pi * f0 / sr; c = math.cos(w0); s = math.sin(w0)
    alpha = {'h': s / (2 * f0 / w) if w else 0, 'k': s / (2 * f0 / (w * 1000)) if w else 0,
             'o': s * math.sinh(math.log(2) / 2 * w * w0 / s), 'q': s / (2 * w),
             's': s / 2 * math.sqrt(max(0.0, (A + 1 / A) * (1 / w - 1) + 2)) if w else 0}[t]
    if nome == 'equalizer':
        return (1 + alpha * A, -2 * c, 1 - alpha * A), (1 + alpha / A, -2 * c, 1 - alpha / A)
    if nome == 'highpass':
        return ((1 + c) / 2, -(1 + c), (1 + c) / 2), (1 + alpha, -2 * c, 1 - alpha)
    if nome == 'lowpass':
        return ((1 - c) / 2, 1 - c, (1 - c) / 2), (1 + alpha, -2 * c, 1 - alpha)
    r = 2 * math.sqrt(A) * alpha
    if nome == 'highshelf':
        return ((A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)),
                ((A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r))
    if nome == 'lowshelf':
        return ((A * ((A + 1) - (A - 1) * c + r), 2 * A * ((A - 1) - (A + 1) * c), A * ((A + 1) - (A - 1) * c - r)),
                ((A + 1) + (A - 1) * c + r, -2 * ((A - 1) + (A + 1) * c), (A + 1) + (A - 1) * c - r))
    raise ValueError(f'filtro che non so modellare: {nome}')


def risposta_catena_db(catena, freq, sr=SR):
    """Il guadagno in dB della catena di ffmpeg a ogni frequenza. Un filtro che non so modellare non si ignora: ValueError."""
    filtri = []
    for pezzo in [p for p in catena.split(',') if p.strip()]:
        nome, _, resto = pezzo.strip().partition('=')
        if nome in _SOLO_VOLUME:
            continue
        op = {}
        for kv in [x for x in resto.split(':') if x]:
            k, uguale, v = kv.partition('=')
            if not uguale:
                raise ValueError(f'{nome}: opzione senza nome ({kv}), scrivila come chiave=valore')
            op[k] = v
        filtri.append(_biquad(nome, op, sr))
    out = []
    for f in freq:
        z = complex(math.cos(2 * math.pi * f / sr), -math.sin(2 * math.pi * f / sr))  # e^{-jω}
        h = 1 + 0j
        for (b0, b1, b2), (a0, a1, a2) in filtri:
            h *= (b0 + b1 * z + b2 * z * z) / (a0 + a1 * z + a2 * z * z)
        out.append(20 * math.log10(max(abs(h), 1e-12)))
    return out


# ——— le parti che misurano il suono vero (numpy e ffmpeg) ———

def spettro_medio(x, sr=SR, n=2048, hop=512):
    """Spettro medio dove si parla (Hann 2048, passo 512, finestre sopra un decimo del 90° percentile), come lo misura il
    direttore della voce. Ritorna (potenze, frequenze) come liste, per presenza()."""
    import numpy as np
    if len(x) < n:
        return [], []
    fr = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    e = np.sqrt((fr ** 2).mean(1))
    att = e > np.percentile(e, 90) * 0.1
    if not att.any():
        return [], []
    P = (np.abs(np.fft.rfft(fr[att], axis=1)) ** 2).mean(0)
    return P.tolist(), np.fft.rfftfreq(n, 1 / sr).tolist()


def decodifica(path):
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def _tono():
    spec = importlib.util.spec_from_file_location('tono', os.path.join(QUI, 'tono.py'))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


def _v(x, cifre=2):
    return f'{x:.{cifre}f}'.replace('.', ',')


def main(argv):
    """Controlla che si possa lavorare, poi lavora. Ogni impedimento esce 2: l'1 vuol dire solo «presenza persa»."""
    if len(argv) == 2 and argv[1] == '--catena':
        print(CATENA_RIFINITURA)
        return 0
    if len(argv) != 4:
        print('Uso: python3 -I parlato.py <registrazione.mp3> <cartella di uscita> <copione.json>', file=sys.stderr)
        return 2
    def non_posso(perche):
        print(f'Non ho potuto preparare la voce: {perche}. Non è un rosso della presenza: è un lavoro non fatto.', file=sys.stderr)
        return 2
    # Prima i dati (presa, cartella, copione, pause): si controllano senza attrezzi, quindi lo prova anche la CI
    # senza numpy né ffmpeg (collaudo W6). Poi gli attrezzi.
    src, out = argv[1], argv[2].rstrip('/')
    if not os.path.isfile(src):
        return non_posso(f'la registrazione {src} non c\'è')
    if not os.path.isdir(out):
        return non_posso(f'la cartella di uscita {out} non c\'è: creala prima')
    try:
        cop = json.load(open(argv[3]))
    except (OSError, ValueError) as e:
        return non_posso(f'il copione {argv[3]} non si legge ({e})')
    if not isinstance(cop, dict) or not isinstance(cop.get('frasi'), list) or not cop['frasi']:
        return non_posso('il copione non ha l\'elenco «frasi»')
    storte = pause_storte(cop)
    if storte:
        return non_posso('pause che non sono secondi da zero in su: ' + ', '.join(storte))
    try:
        import numpy  # noqa: F401
    except ImportError:
        return non_posso('manca numpy (pip install numpy)')
    if not shutil.which('ffmpeg'):
        return non_posso('manca ffmpeg')
    try:
        return _prepara(src, out, cop)
    except subprocess.CalledProcessError as e:
        return non_posso(f'ffmpeg si è fermato ({e})')
    except Exception as e:  # un guasto non è «presenza persa»: lo dico com'è, con l'uscita 2
        return non_posso(f'{type(e).__name__}: {e}')


def _prepara(src, out, cop):
    import numpy as np
    x = decodifica(src)
    FINE = len(x) / SR

    # ——— 1. dove si parla: inviluppo a passi di 10 ms, voce dove supera la soglia; buchi sotto 80 ms sono consonanti, non pause ———
    HOP, WIN = int(0.010 * SR), int(0.030 * SR)
    NF = (len(x) - WIN) // HOP
    DB = 20 * np.log10(np.maximum(np.array([np.sqrt(np.mean(x[i * HOP:i * HOP + WIN] ** 2)) for i in range(NF)]), 1e-9))

    def parlato_a(soglia_db):
        n = NF
        on = DB > soglia_db
        seg, i = [], 0
        while i < n:
            if on[i]:
                j = i
                while j < n and on[j]: j += 1
                seg.append([i * HOP / SR, (j * HOP + WIN) / SR]); i = j
            else: i += 1
        unito = []
        for s in seg:
            if unito and s[0] - unito[-1][1] < 0.08: unito[-1][1] = s[1]
            else: unito.append(s)
        return [s for s in unito if s[1] - s[0] >= 0.05]

    frasi = cop['frasi']
    n = len(frasi)
    for soglia in (-36, -33, -30, -27):
        S = parlato_a(soglia)
        if len(S) >= n: break
    else:
        print(f'Nella registrazione trovo {len(S)} pezzi di voce e il copione ha {n} frasi: la lettura non ha le pause fra le frasi.', file=sys.stderr)
        return 2

    # ——— 2. quali pezzi formano ogni frase: la divisione che rispetta di più la lunghezza in sillabe, con le pause lunghe fra le frasi ———
    syl = [sillabe(f) for f in frasi]
    parlato_tot = sum(e - s for s, e in S)
    r = parlato_tot / sum(syl)
    m = len(S)

    def costo(i, a, b):  # frase i fatta dei pezzi a..b
        dur = S[b][1] - S[a][0]
        atteso = syl[i] * r
        c = ((dur - atteso) / atteso) ** 2
        c += sum(max(0.0, S[k + 1][0] - S[k][1] - 0.22) * 6 for k in range(a, b))  # una pausa lunga dentro una frase è sospetta
        return c
    INF = float('inf')
    best = [[INF] * (m + 1) for _ in range(n + 1)]; da = [[-1] * (m + 1) for _ in range(n + 1)]
    best[0][0] = 0.0
    for i in range(1, n + 1):
        for b in range(i, m + 1):
            for a in range(i - 1, b):
                if best[i - 1][a] == INF: continue
                c = best[i - 1][a] + costo(i - 1, a, b - 1)
                if c < best[i][b]: best[i][b], da[i][b] = c, a
    gruppi, b = [], m
    for i in range(n, 0, -1):
        a = da[i][b]; gruppi.append((a, b - 1)); b = a
    gruppi.reverse()
    # confini a mano (6/12/2026 sera): con le voci Gemini la divisione per sillabe sbaglia, perché la voce fa pause lunghe dentro
    # le frasi («Tutte... tranne una») e nessuna pausa fra due frasi («non paghi, se vendi»). Allora il copione può portare
    # "confini": per ogni frase [inizio, fine] in secondi della presa grezza, letti da una trascrizione pezzo per pezzo.
    # Ogni pezzo di voce va alla frase che contiene il suo centro; una frase senza pezzi è un errore, non un'ipotesi.
    if cop.get('confini'):
        C = cop['confini']
        if len(C) != n:
            print(f'I confini a mano sono {len(C)} e le frasi {n}: devono essere uno per frase.', file=sys.stderr)
            return 2
        gruppi = []
        for i, (c0, c1) in enumerate(C):
            idx = [k for k, (a_, b_) in enumerate(S) if c0 - 0.03 <= (a_ + b_) / 2 <= c1 + 0.03]
            if not idx:
                print(f'Nessun pezzo di voce fra {c0} e {c1} s per «{frasi[i]}».', file=sys.stderr)
                return 2
            gruppi.append((idx[0], idx[-1]))
        if any(gruppi[i][0] <= gruppi[i - 1][1] for i in range(1, n)):
            print('Due frasi a mano si accavallano: controlla i confini.', file=sys.stderr)
            return 2
    FRASI = [(frasi[i], round(S[a][0], 3), round(S[b][1], 3)) for i, (a, b) in enumerate(gruppi)]
    interne = {i: [S[k + 1][0] for k in range(a, b)] for i, (a, b) in enumerate(gruppi)}  # dove la voce riparte dopo una pausa breve

    # punti dentro una frase (dove deve cadere un taglio): per sillabe, agganciati a una ripartenza vera se è vicina
    PUNTI = {}
    for parola, frase in cop.get('punti', {}).items():
        i = frasi.index(frase)
        k = frase.lower().index(parola.lower())  # «anche» deve trovare «ANCHE» (6/12 sera: le maiuscole sono per la voce, non per il taglio)
        prima = len(re.findall(r'[aeiouàèéìòóù]+', frase[:k].lower().replace('mycity', 'maisiti')))
        _, ini, fin = FRASI[i]
        stima = ini + prima / syl[i] * (fin - ini)
        vicine = [t for t in interne[i] if abs(t - stima) < 0.2]
        if vicine:
            PUNTI[parola] = round(min(vicine, key=lambda t: abs(t - stima)), 3)
            continue
        # senza una pausa vicina: il confine fra due parole è quasi sempre una valle dell'inviluppo; la più profonda entro 0,2 s
        a0, a1 = int((stima - 0.2) * SR / HOP), int((stima + 0.2) * SR / HOP)
        fin_ = DB[a0:a1]
        j = int(np.argmin(fin_))
        PUNTI[parola] = round((a0 + j) * HOP / SR + WIN / 2 / SR if fin_[j] < np.median(fin_) - 6 else stima, 3)

    VIA = set(cop.get('via', []))
    PAUSA = cop.get('pausa', {})
    PAUSA_BASE = cop.get('pausa_base', 0.30)
    XF = int(0.015 * SR)  # dissolvenza fra i due pezzi di una pausa (dentro il silenzio)

    # ——— 3. cucitura: ogni frase tenuta con la sua parte di pausa prima e dopo, tutto audio originale contiguo ———
    tenute = [f for f in FRASI if f[0] not in VIA]
    pezzi, battute, t, pre_dopo = [], [], 0.0, 0.0
    for i, (testo, ini, fin) in enumerate(tenute):
        a = 0.0 if i == 0 else ini - pre_dopo
        if i + 1 < len(tenute):
            g = PAUSA.get(testo, PAUSA_BASE)
            nxt = tenute[i + 1]
            orig_idx = FRASI.index(nxt)
            spazio_prima = nxt[1] - FRASI[orig_idx - 1][2]
            spazio_dopo = FRASI[FRASI.index((testo, ini, fin)) + 1][1] - fin
            post = min(g / 2, spazio_prima - 0.01)
            pre = min(g - post, spazio_dopo - 0.01)
            b = fin + pre
            pre_dopo = post
        else:
            b = FINE
        seg = x[int(a * SR):int(b * SR)].copy()
        inizio_nuovo = t - (XF / SR if i > 0 else 0)
        battute.append({'testo': testo, 't': round(inizio_nuovo + (ini - a), 3), 'fine': round(inizio_nuovo + (fin - a), 3)})
        for nome, tp in PUNTI.items():
            if ini <= tp < fin:
                battute[-1].setdefault('punti', {})[nome] = round(inizio_nuovo + (tp - a), 3)
        pezzi.append(seg)
        t = inizio_nuovo + len(seg) / SR

    y = pezzi[0]
    for p in pezzi[1:]:
        k = np.linspace(0, np.pi / 2, XF)
        mezzo = y[-XF:] * np.cos(k) + p[:XF] * np.sin(k)
        y = np.concatenate([y[:-XF], mezzo, p[XF:]])

    # l'ultima parola si accompagna a zero in 80 ms e restano 0,7 s d'aria, così la stanza chiude la frase invece di tagliarla
    fine_voce = tenute[-1][2] - (FINE - len(y) / SR)
    y = y[:int(min(len(y) / SR, fine_voce + 0.12) * SR)]
    nf = int(0.08 * SR)
    y[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
    y = np.concatenate([y, np.zeros(int(0.7 * SR))])
    grezza = y.copy()  # la presa cucita, prima di stanza e filtro: il metro della presenza

    # stanza piccola: risposta all'impulso sintetica (rumore che decade, RT60 ~0,32 s, scura), 8 ms di ritardo, bagnato −24 dB (era −19: più vicina)
    rng = np.random.default_rng(7)
    n_ir = int(0.45 * SR)
    tt = np.arange(n_ir) / SR
    ir = rng.standard_normal(n_ir) * np.exp(-6.91 * tt / 0.32)
    ir = np.convolve(ir, np.ones(6) / 6, mode='same')
    ir = np.concatenate([np.zeros(int(0.008 * SR)), ir])
    ir /= np.sqrt((ir ** 2).sum())
    L = len(y) + len(ir) - 1
    nfft = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(y, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(y)]
    wet *= np.sqrt((y ** 2).mean() / max((wet ** 2).mean(), 1e-12)) * 10 ** (STANZA_DB / 20)
    z = y + wet
    z /= max(1.0, np.abs(z).max() / 0.95)

    tmp = out + '/_grezza.wav'
    rifinita_tmp = out + '/_rifinita.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=z.astype(np.float64).tobytes(), check=True)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-af', CATENA_RIFINITURA,
                    '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k', rifinita_tmp], check=True)
    os.remove(tmp)
    durata = len(z) / SR

    # ——— 4. referto «prosodia»: (a) presenza = il freno; (b) velocità e (c) tono = avvisi da tarare ———
    Pg, freq = spettro_medio(grezza)
    Pr, _ = spettro_medio(decodifica(rifinita_tmp))
    pres = presenza(Pg, Pr, freq) if Pg and Pr else {'banda_hz': list(BANDA_PRESENZA), 'verdetto': 'non misurata', 'perche': 'nessuna finestra di voce'}
    vel = rapporto_velocita(battute)
    try:
        t_meta = (battute[0]['t'] + battute[-1]['fine']) / 2
        ton = calo_tono(_tono().traccia(rifinita_tmp), t_meta)
    except Exception as e:  # (c) è solo un avviso: se non si misura lo dico, non fermo la voce
        ton = {'calo_st': None, 'perche': f'tono non misurato: {e}', 'avviso': 'solo misura'}
    prosodia = {'presenza': pres, 'velocita': vel, 'tono': ton, 'catena': CATENA_RIFINITURA, 'stanza_db': STANZA_DB}

    suffisso = {'verde': '', 'rosso': '-presenza-persa'}.get(pres['verdetto'], '-non-misurata')
    os.replace(rifinita_tmp, f'{out}/intera{suffisso}.mp3')
    json.dump({'origine': cop.get('origine', src), 'durata': round(durata, 3), 'tolte': sorted(VIA),
               'frasi_trovate': [{'testo': f, 'ini': a, 'fine': b} for f, a, b in FRASI], 'battute': battute, 'prosodia': prosodia},
              open(f'{out}/battute{suffisso}.json', 'w'), ensure_ascii=False, indent=1)
    print(f'soglia {soglia} dB, {m} pezzi di voce per {n} frasi; durata {durata:.2f} s con 0,7 s d\'aria in fondo (registrazione {FINE:.2f})')
    for f, a, b in FRASI:
        print(f'  trovata {a:6.2f}–{b:6.2f}  {f}')
    for b in battute:
        print(f"{b['t']:6.2f}–{b['fine']:6.2f}  {b['testo']}  {b.get('punti', '')}")
    if vel.get('rapporto'):
        print(f"velocità (avviso): frasi lunghe da {_v(vel['piu_lenta']['sillabe_al_secondo'])} a {_v(vel['piu_veloce']['sillabe_al_secondo'])} sillabe al secondo, rapporto {_v(vel['rapporto'])}")
    if ton.get('calo_st') is not None:
        print(f"tono (avviso): la seconda metà scende di {_v(ton['calo_st'])} semitoni rispetto alla prima ({_v(ton['prima_hz'], 1)} → {_v(ton['seconda_hz'], 1)} Hz)")
    piu = lambda d: ('+' if d >= 0 else '') + _v(d)
    ac = pres.get('acuti', {})
    if pres['verdetto'] == 'verde':
        print(f"presenza 2-4 kHz: {_v(pres['grezza_db'])} → {_v(pres['rifinita_db'])} dB ({piu(pres['delta_db'])} dB); acuti 4-10 kHz "
              f"{piu(ac['delta_db'])} dB: la rifinitura non toglie squillo")
        return 0
    if pres['verdetto'] == 'rosso':
        perso = []
        if pres['verdetto_banda'] == 'rosso':
            perso.append(f"{_v(-pres['delta_db'])} dB di presenza fra 2 e 4 kHz ({_v(pres['grezza_db'])} → {_v(pres['rifinita_db'])} dB, il limite è {_v(-SOGLIA_PRESENZA_DB, 1)} dB)")
        if ac.get('verdetto') == 'rosso':
            perso.append(f"{_v(-ac['delta_db'])} dB di acuti fra 4 e 10 kHz ({_v(ac['grezza_db'])} → {_v(ac['rifinita_db'])} dB, il limite è {_v(-SOGLIA_ACUTI_DB, 1)} dB)")
        print(f"ROSSO: la rifinitura toglie {' e '.join(perso)}. È la voce «anestetizzata» del 5/12. Ho scritto intera-presenza-persa.mp3 e "
              f"battute-presenza-persa.json, non intera.mp3: cambia CATENA_RIFINITURA, non il limite.", file=sys.stderr)
        return 1
    perche = pres.get('perche') or ac.get('perche') or ''
    print(f"Non ho potuto misurare la presenza ({perche}): file scritti con -non-misurata nel nome. Non misurato non è verde.", file=sys.stderr)
    return 2

if __name__ == '__main__':
    sys.exit(main(sys.argv))
