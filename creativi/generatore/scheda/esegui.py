#!/usr/bin/env python3
"""Esegue un lavoro del generatore sulla scheda: scarica i modelli, genera le immagini chiave e le varianti delle clip
con ComfyUI, le giudica, rifà a passi pieni le scene eroe e ingrandisce le vincitrici a 1080×1920.

Uso (sulla scheda, dopo avvia.sh, dalla cartella del lavoro):
    python3 esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora <dollari all'ora della scheda>

Il tetto firmato sta in lavoro.json: senza tetto, senza un prezzo all'ora vero, con un preventivo sopra il tetto, o con un
lavoro che al prezzo vero non ci sta nei minuti pagati (con un margine del 10%), non parte niente (uscita 2).
L'orologio si ricava dal tetto e dal prezzo vero della scheda: quando i minuti finiscono si ferma, anche a metà di un grafo,
di uno scarico o di un giudizio, e lo dice. Chi spegne la scheda NON è questo programma: è il guardiano di avvia.sh
(`--guardiano`, stesso file, un processo a parte che non dipende da questo).
Scrive uscite/<scena>/v<n>.mp4, uscite/<scena>/vincitrice.mp4 ed esito.json, aggiornato dopo ogni passo. Si riparte da dove
era, ma solo con lo stesso lavoro: ogni scena ha un'impronta (lavoro.json, giudizio.scene[id].impronta) e ogni grafo la sua;
se cambiano, le clip vecchie vanno in uscite/<scena>/archivio/<data>/ (mai cancellate) e si rifanno.
Uscita: 0 tutte le scene buone e ingrandite; 1 qualche scena da rifare, mancante o non finita, o tempo finito;
2 uso sbagliato, tetto o prezzo; 3 il programma è caduto, è stato interrotto, o ComfyUI è bloccato (esito.json lo dice: `stato`).
Non usa chiavi: i modelli sono pubblici. Nessun pezzo si cancella: le varianti scartate restano accanto alla vincitrice.
"""
import argparse, hashlib, http.client, json, math, os, re, shlex, shutil, signal, subprocess, sys, time, traceback, urllib.request, urllib.error, urllib.parse, uuid

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'giudice'))
sys.path.insert(0, QUI)

RE_VARIANTE = re.compile(r'v(\d+)\.mp4')  # solo le varianti: non la piena, non la vincitrice ingrandita (G7)
MARGINE_MINUTI = 1.10          # come lib/conto.mjs: una prova li confronta
PREZZO_ORA_MIN, PREZZO_ORA_MAX = 0.05, 10.0
TETTO_MASSIMO = 20.0           # come lib/conto.mjs
MASSIMO_PROVA_FINTA = 240.0    # minuti: la prova finta non deve poter girare per giorni
ATTESA_GRAFO_DI_SERIE = 600.0  # se il lavoro non dice quanto aspettare un grafo
USCITA_CADUTA = 3


class TempoFinito(Exception):
    """I minuti concessi dal tetto sono finiti."""


class GrafoBloccato(RuntimeError):
    """Un grafo non finisce nel tempo che gli spetta: ComfyUI è probabilmente bloccato (S9)."""


class ComfyBloccata(Exception):
    """ComfyUI non risponde più o sbaglia sempre allo stesso modo: si smette invece di provare tutti i grafi (S9)."""


class ErroreScena(RuntimeError):
    """Un pezzo non riesce, ma le altre scene vanno avanti (per esempio l'ingrandimento di una scena)."""


class ErroreScarico(RuntimeError):
    """Un modello non è arrivato intero."""


class Interrotto(BaseException):
    """SIGTERM o Ctrl-C: si ferma anche ComfyUI e si scrive l'esito vero."""


# --- argomenti e numeri ----------------------------------------------------------------------------------------------
def leggi_argomenti(argv=None):
    a = argparse.ArgumentParser()
    a.add_argument('--lavoro', default='lavoro.json')
    a.add_argument('--comfy', default='/workspace/ComfyUI')
    a.add_argument('--url', default='http://127.0.0.1:8188')
    a.add_argument('--uscite', default='uscite')
    a.add_argument('--prezzo-ora', type=float, default=None, help='OBBLIGATORIO (fuori dalla prova finta): dollari all\'ora della scheda noleggiata, quello vero')
    a.add_argument('--max-minuti', type=float, default=None, help='un freno più stretto di quello che dà il tetto')
    a.add_argument('--salta-scarico', action='store_true')
    a.add_argument('--prova-finta', action='store_true', help='solo col ComfyUI finto (lo riconosce): niente scarico; senza tetto nel lavoro non si controlla nemmeno il tetto')
    a.add_argument('--attesa-max', type=float, default=None, help='secondi massimi per un singolo grafo, se più stretti di quelli del lavoro')
    a.add_argument('--pausa', type=float, default=2.0, help='secondi fra una domanda e l\'altra a ComfyUI')
    a.add_argument('--solo-controlli', action='store_true', help='fa i conti del tetto e dei minuti, li stampa in JSON ed esce senza toccare niente')
    g = a.add_argument_group('guardiano (lo lancia avvia.sh, non a mano)')
    g.add_argument('--guardiano', action='store_true', help='non lavora: aspetta la fine dei minuti pagati e spegne la scheda')
    g.add_argument('--acceso-alle', type=float, default=None, help='quando la scheda è stata accesa (secondi dall\'epoca); di serie adesso')
    g.add_argument('--margine-s', type=float, default=0.0, help='secondi dopo i minuti pagati prima di distruggere (lancia.mjs scrive il suo, MARGINE_GUARDIANO_S: di serie 0, il guardiano è l\'ultima rete, non il primo)')
    g.add_argument('--riprova-s', type=float, default=20.0, help='ogni quanto riprova a distruggere se non ci riesce')
    g.add_argument('--ultima-difesa', default='kill -TERM 1', help='comando di ultima difesa dopo 3 distruzioni fallite (non verificato su vast.ai)')
    return a.parse_args(argv)


def e_numero(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def numeri_del_lavoro(L):
    """Il tetto e i numeri che ne derivano, controllati come fa il comando prepara. Ritorna (dict, errore)."""
    tetto, prev = L.get('tetto'), L.get('preventivo') or {}
    if not e_numero(tetto) or tetto <= 0:
        return None, 'lavoro.json non ha un tetto firmato: nessuna scheda lavora senza un tetto di spesa scritto (prepara il lavoro con --tetto)'
    if tetto > TETTO_MASSIMO:
        return None, f'il tetto ({tetto} $) è oltre il massimo per una prova ({TETTO_MASSIMO:g} $): un tetto più alto si decide a parte con Nicola'
    if not e_numero(prev.get('totale')) or prev['totale'] > tetto:
        return None, f"il preventivo ({prev.get('totale')} $) supera il tetto ({tetto} $)"
    traffico = prev.get('costoTraffico', 0)
    vero = os.environ.get('TRAFFICO_VERO')  # il traffico della scheda NOLEGGIATA, in dollari, passato da lancia.mjs (terzo collaudo, L2)
    if vero not in (None, ''):
        try:
            if not e_numero(float(vero)):
                return None, f'TRAFFICO_VERO ({vero!r}) non è un numero'
            traffico = float(vero)  # R2: il traffico VERO della scheda noleggiata, lo stesso numero con cui lancia.mjs ferma il lavoro (così il guardiano scatta DOPO di lui)
        except ValueError:
            return None, f'TRAFFICO_VERO ({vero!r}) non è un numero'
    if not e_numero(traffico) or traffico < 0 or traffico >= tetto:
        return None, f'il costo del traffico scritto nel lavoro ({traffico}) non è un numero sensato: ripreparalo'
    orologio = L.get('orologio') or {}
    prep, chiu = orologio.get('preparazione_s', 600), orologio.get('chiusura_s', 300)
    if not e_numero(prep) or not e_numero(chiu) or not (0 <= prep <= 7200) or not (0 <= chiu <= 7200):
        return None, f'preparazione e chiusura scritte nel lavoro ({prep}, {chiu} s) non sono numeri sensati: ripreparalo'
    stimati = prev.get('minutiEsegui')
    if not e_numero(stimati) or stimati <= 0:
        return None, 'il preventivo non dice i minuti di lavoro stimati (minutiEsegui): è un lavoro vecchio, ripreparalo'
    return {'tetto': float(tetto), 'traffico': float(traffico), 'fuori_s': float(prep + chiu), 'stimati': float(stimati)}, None


def controlla_prezzo(prezzo):
    if not e_numero(prezzo):
        return f"il prezzo all'ora ({prezzo}) non è un numero: scrivi quello vero, per esempio 0.45"
    if not (PREZZO_ORA_MIN <= prezzo <= PREZZO_ORA_MAX):
        return f"il prezzo all'ora ({prezzo} $) è fuori da {PREZZO_ORA_MIN}-{PREZZO_ORA_MAX:g} $: controlla di non averlo scritto al minuto o in centesimi"
    return None


def conto(L, a):
    """Dal tetto e dal prezzo della scheda ai minuti di esegui.py. Ritorna (dict, errore). Come lib/conto.mjs."""
    if a.max_minuti is not None and (not e_numero(a.max_minuti) or a.max_minuti <= 0):
        return None, f'--max-minuti ({a.max_minuti}) deve essere un numero maggiore di zero'
    if a.prova_finta:
        if not a.salta_scarico:
            return None, '--prova-finta vale solo con --salta-scarico: senza tetto non si scarica e non si genera niente di vero'
        libero = min(a.max_minuti if a.max_minuti is not None else 90.0, MASSIMO_PROVA_FINTA)
        if L.get('tetto') is None and a.prezzo_ora is None:
            return {'minuti': libero, 'minuti_tetto': None, 'stimati': None, 'servono': None, 'prezzo': None, 'pagato_s': None, 'avvisi': []}, None
    n, errore = numeri_del_lavoro(L)
    if errore:
        return None, errore
    if a.prezzo_ora is None:
        if a.prova_finta:
            return {'minuti': libero, 'minuti_tetto': None, 'stimati': n['stimati'], 'servono': None, 'prezzo': None, 'pagato_s': None, 'avvisi': []}, None
        return None, "manca il prezzo all'ora della scheda (--prezzo-ora): senza un prezzo vero i minuti non si possono contare"
    errore = controlla_prezzo(a.prezzo_ora)
    if errore:
        return None, errore
    prezzo, avvisi = a.prezzo_ora, []
    previsto = (L.get('scheda') or {}).get('prezzoOra')
    if e_numero(previsto) and previsto > 0 and (prezzo > 2 * previsto or prezzo < previsto / 2):
        avvisi.append(f'il prezzo vero ({prezzo} $/ora) è molto lontano da quello del preventivo ({previsto} $/ora): rileggilo')
    pagato_s = (n['tetto'] - n['traffico']) / prezzo * 3600
    minuti_tetto = pagato_s / 60 - n['fuori_s'] / 60
    servono = n['stimati'] * MARGINE_MINUTI
    if minuti_tetto < servono:
        return None, (f"a {prezzo} $/ora il lavoro stimato chiede {n['stimati']:.0f} minuti (con il margine {servono:.0f}), il tetto di {n['tetto']:g} $ "
                      f'ne paga {max(minuti_tetto, 0):.0f}: alza il tetto o togli varianti')
    minuti = min(minuti_tetto, a.max_minuti) if a.max_minuti is not None else minuti_tetto
    if minuti <= 0 or not math.isfinite(minuti):
        return None, f"con questo tetto ({n['tetto']:g} $) e questo prezzo ({prezzo} $/ora) non resta tempo per lavorare"
    if a.prova_finta:
        minuti = min(minuti, MASSIMO_PROVA_FINTA)
    return {'minuti': minuti, 'minuti_tetto': minuti_tetto, 'stimati': n['stimati'], 'servono': servono, 'prezzo': prezzo, 'pagato_s': pagato_s, 'avvisi': avvisi}, None


def impronta_grafo(grafo):
    return hashlib.sha256(json.dumps(grafo, sort_keys=True).encode()).hexdigest()[:16]


def pulisci(x):
    """NaN e infiniti non sono JSON: Node non li legge. Si scrivono come null (S3)."""
    if isinstance(x, float) and not math.isfinite(x):
        return None
    if isinstance(x, dict):
        return {k: pulisci(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [pulisci(v) for v in x]
    return x


class Esito:
    def __init__(self, percorso):
        self.percorso = percorso
        self.d = json.load(open(percorso)) if os.path.exists(percorso) else {}
        for k, v in {'passi': {}, 'clip': {}, 'scene': {}, 'immagini': {}, 'gb_scaricati': 0, 'secondi': {}, 'impronte': {}, 'archiviate': []}.items():
            self.d.setdefault(k, v)

    def salva(self):
        tmp = self.percorso + '.tmp'
        with open(tmp, 'w') as f:
            json.dump(pulisci(self.d), f, indent=2, ensure_ascii=False, allow_nan=False)
        os.replace(tmp, self.percorso)

    def tempo(self, chiave, secondi):
        self.d['secondi'][chiave] = round(self.d['secondi'].get(chiave, 0) + secondi, 1)


# --- il guardiano: spegne la scheda a tempo scaduto, qualunque cosa succeda a esegui.py -------------------------------
def puo_distruggere():
    """Il guardiano può agire solo con la chiave che vast.ai mette da sé nell'istanza (CONTAINER_ID e CONTAINER_API_KEY)."""
    return bool(os.environ.get('CONTAINER_ID') and os.environ.get('CONTAINER_API_KEY'))


def distruggi_istanza():
    """DISTRUGGE questa istanza con la stessa chiamata del ponte (scheda/ponte.py): DELETE su vast.ai con la chiave dell'istanza,
    senza il programma `vastai` (quarto collaudo, R1: `vastai destroy instance` senza -y chiede «[y/N]», legge l'ingresso vuoto,
    scrive «Aborted.» ed esce 0, e il guardiano si crederebbe riuscito). Distruggere e non fermare: una scheda ferma paga il disco.
    Riuscita SOLO con la risposta 200 e `success` vero nel JSON. Ritorna (riuscita, descrizione): mai la chiave."""
    cid, chiave = os.environ.get('CONTAINER_ID'), os.environ.get('CONTAINER_API_KEY')
    if not cid or not chiave:
        return False, 'mancano CONTAINER_ID o CONTAINER_API_KEY'
    url = os.environ.get('VAST_API', 'https://console.vast.ai/api/v0').rstrip('/') + '/instances/' + urllib.parse.quote(cid, safe='') + '/'
    richiesta = urllib.request.Request(url, method='DELETE', headers={'Authorization': 'Bearer ' + chiave, 'Accept': 'application/json'})
    try:
        with urllib.request.urlopen(richiesta, timeout=30) as r:
            corpo = r.read(4000).decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        # il 404 NON vuol dire «già sparita»: questo guardiano gira DENTRO il contenitore, quindi l'istanza esiste; un 404 è un errore da riprovare (quinto collaudo, N1)
        return False, f'vast.ai ha risposto {e.code}'
    except (OSError, ValueError) as e:
        return False, f'chiamata non riuscita ({type(e).__name__}: {e})'
    try:
        j = json.loads(corpo)
    except ValueError:
        return False, f'risposta senza JSON: {corpo[:120]!r}'
    if isinstance(j, dict) and j.get('success') is True:
        return True, 'success vero'
    return False, f'200 ma success non vero: {corpo[:120]!r}'


def guardiano(a):
    L = json.load(open(a.lavoro))
    n, errore = numeri_del_lavoro(L)
    if not errore:
        errore = controlla_prezzo(a.prezzo_ora) if a.prezzo_ora is not None else "manca il prezzo all'ora (--prezzo-ora)"
    if errore:
        print(f'❌ guardiano: {errore}', file=sys.stderr, flush=True)
        return 2
    pagato_s = (n['tetto'] - n['traffico']) / a.prezzo_ora * 3600
    acceso = a.acceso_alle if a.acceso_alle is not None else time.time()
    scade = acceso + pagato_s + a.margine_s
    cartella = os.path.dirname(os.path.abspath(a.lavoro))
    stato = os.path.join(cartella, 'guardiano.json')
    json.dump({'pid': os.getpid(), 'acceso_alle': acceso, 'scade_alle': scade, 'pagato_s': round(pagato_s, 1),
               'spegnimento': 'DELETE su vast.ai con la chiave dell\'istanza' if puo_distruggere() else 'NESSUNO: spegni a mano'},
              open(stato, 'w'), allow_nan=False)
    print(f'guardiano acceso (pid {os.getpid()}): spegne la scheda fra {max(0, scade - time.time()):.0f} s', flush=True)
    while time.time() < scade:
        time.sleep(min(1.0, max(0.05, scade - time.time())))
    print('⏱️ I MINUTI PAGATI DAL TETTO SONO FINITI: SPENGO LA SCHEDA', flush=True)
    falliti = 0
    while True:
        if puo_distruggere():
            riuscita, come = distruggi_istanza()
            print(f'distruzione: {"riuscita" if riuscita else "NON riuscita"} ({come})', flush=True)
            if riuscita:
                return 0
        else:
            print('❌ DISTRUZIONE IMPOSSIBILE: mancano CONTAINER_ID o CONTAINER_API_KEY. DISTRUGGI LA SCHEDA A MANO: vastai destroy instance <ID dell\'istanza> (con -y), oppure il pulsante nel pannello di vast.ai', flush=True)
        falliti += 1
        if falliti == 3:
            print(f'ultima difesa: {a.ultima_difesa}', flush=True)
            try:
                subprocess.run(shlex.split(a.ultima_difesa), timeout=30)
            except (OSError, subprocess.SubprocessError) as e:
                print(f'ultima difesa non riuscita ({e})', flush=True)
        time.sleep(a.riprova_s)


def controlla_guardiano(cartella):
    """Non si accende nessuna spesa senza il guardiano vivo (S2). Ritorna l'errore o None."""
    p = os.path.join(cartella, 'guardiano.json')
    try:
        g = json.load(open(p))
        os.kill(int(g['pid']), 0)
    except (OSError, ValueError, KeyError, TypeError):
        return ("il guardiano dello spegnimento non è acceso (manca o è morto guardiano.json): la scheda va accesa con avvia.sh, "
                "che lo lancia; senza di lui il tetto vale solo se qualcuno spegne la scheda a mano")
    return None


# --- scarico dei modelli -----------------------------------------------------------------------------------------------
BLOCCO = 1 << 20


def _intestazioni(extra=None):
    h = {'User-Agent': 'generatore-video'}
    h.update(extra or {})
    return h


def lunghezza_server(url):
    """La lunghezza vera del file secondo il server (GET con Range 0-0: HEAD con i rimandi non è affidabile). None se non si sa."""
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=_intestazioni({'Range': 'bytes=0-0'})), timeout=20) as r:
            cr = r.headers.get('Content-Range')
            if r.status == 206 and cr and '/' in cr and cr.split('/')[-1].isdigit():
                return int(cr.split('/')[-1])
            if r.status == 200 and (r.headers.get('Content-Length') or '').isdigit():
                return int(r.headers['Content-Length'])
    except (urllib.error.URLError, OSError):
        pass
    return None


def scarica_uno(m, dest, scadenza):
    """Scarica un modello nel suo .part, lo controlla lì e solo dopo lo mette al suo posto. Ritorna i byte trasferiti."""
    parz = dest + '.part'
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    gia = os.path.getsize(parz) if os.path.exists(parz) else 0
    extra = {'Range': f'bytes={gia}-'} if gia else {}
    try:
        r = urllib.request.urlopen(urllib.request.Request(m['url'], headers=_intestazioni(extra)), timeout=20)
    except urllib.error.HTTPError as e:
        if e.code == 416:  # il .part ha già tutto, o è più lungo del file: lo dice il server
            cr = e.headers.get('Content-Range') or ''
            if cr.endswith(f'/{gia}'):
                r = None
            else:
                os.replace(parz, parz + '.sbagliato')  # mai cancellato
                raise ErroreScarico(f"{m['file']}: il pezzo scaricato prima non corrisponde al file del server, messo da parte in .part.sbagliato: rilancia")
        else:
            raise ErroreScarico(f"{m['file']}: il server risponde {e.code}")
    except (urllib.error.URLError, OSError) as e:
        raise ErroreScarico(f"{m['file']}: {e}")
    trasferiti = 0
    if r is not None:
        with r:
            cl = r.headers.get('Content-Length')
            if r.status == 206:
                cr = r.headers.get('Content-Range') or ''
                totale = int(cr.split('/')[-1]) if cr.split('/')[-1].isdigit() else None
                modo = 'ab'
            else:
                totale = int(cl) if cl and cl.isdigit() else None
                modo, gia = 'wb', 0
            with open(parz, modo) as f:
                while True:
                    if time.time() > scadenza:
                        raise TempoFinito(f"il tempo concesso dal tetto è finito durante lo scarico di {m['file']}")
                    try:
                        blocco = r.read1(BLOCCO)
                    except (OSError, urllib.error.URLError, http.client.HTTPException) as e:
                        raise ErroreScarico(f"{m['file']}: la connessione si è interrotta ({e}); il pezzo scaricato resta in .part")
                    if not blocco:
                        break
                    f.write(blocco)
                    trasferiti += len(blocco)
    else:
        totale = gia
    dimensione = os.path.getsize(parz)
    if totale is None:
        raise ErroreScarico(f"{m['file']}: il server non dice quanto è lungo: non si può sapere se è arrivato intero")
    if dimensione != totale:
        raise ErroreScarico(f"{m['file']}: arrivati {dimensione} byte su {totale}: il file è troncato, il pezzo resta in .part e al prossimo giro si riprende da lì")
    if m.get('byte') and dimensione != m['byte']:
        os.replace(parz, parz + '.sbagliato')
        raise ErroreScarico(f"{m['file']}: {dimensione} byte, il catalogo ne vuole {m['byte']}: non è il file giusto (messo da parte in .part.sbagliato)")
    os.replace(parz, dest)
    return trasferiti


def scarica(modelli, comfy, esito, scadenza):
    for m in modelli:
        dest = os.path.join(comfy, 'models', m['cartella'], m['file'])
        if os.path.exists(dest):
            vero = lunghezza_server(m['url'])
            if (vero is None and os.path.getsize(dest) > 0) or os.path.getsize(dest) == vero:
                continue
            print(f"{m['file']}: il file che c'è ({os.path.getsize(dest)} byte) non è intero ({vero}): lo riscarico", flush=True)
            os.replace(dest, dest + '.sbagliato')  # mai cancellato
        t0 = time.time()
        trasferiti = scarica_uno(m, dest, scadenza)
        esito.d['gb_scaricati'] = round(esito.d['gb_scaricati'] + trasferiti / 1e9, 3)
        esito.tempo('scarico', time.time() - t0)
        esito.salva()
        print(f"scaricato {m['file']} ({os.path.getsize(dest) / 1e9:.2f} GB) in {time.time() - t0:.0f} s", flush=True)


def modelli_necessari(L, esito, ingresso, uscite):
    """Solo i modelli dei pezzi che mancano: Qwen se manca un'immagine, Wan se manca una clip, le LoRA se manca una veloce (S10)."""
    chiavi_wan = {'wan_alto', 'wan_basso', 'wan_testo', 'wan_vae'}
    lora = {'wan_lora_alto', 'wan_lora_basso'}
    qwen = {'qwen_immagine', 'qwen_testo', 'qwen_vae', 'qwen_lora'}
    serve = set()
    if any(immagine_da_fare(im, esito, ingresso, uscite) for im in L.get('immagini', [])):
        serve |= qwen
    if any(clip_da_fare(c, esito, uscite) for c in L.get('clip', [])):
        serve |= chiavi_wan | lora
    if any(piena_da_fare(c, esito, uscite) for c in L.get('clip_piene', [])):
        serve |= chiavi_wan
    return [m for m in L['modelli']['fissi'] if m.get('chiave') not in (chiavi_wan | lora | qwen) or m['chiave'] in serve]


# --- ComfyUI -----------------------------------------------------------------------------------------------------------
def chiedi(url, dati=None, timeout=60):
    corpo = json.dumps(dati).encode() if dati is not None else None
    req = urllib.request.Request(url, data=corpo, headers={'Content-Type': 'application/json'} if corpo else {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'{url}: {e.code} {e.read().decode(errors="replace")[:800]}')
    except ValueError as e:  # risposta che non è JSON
        raise RuntimeError(f'{url}: risposta che non è JSON ({e})')


def ferma_comfy(base):
    try:
        chiedi(f'{base}/interrupt', {}, timeout=10)
    except Exception:  # noqa: BLE001 — fermarlo è un di più: ci pensa il guardiano
        pass


def esegui_grafo(base, grafo, attesa_max, pausa=2.0, scadenza=None):
    """Manda un grafo a ComfyUI e aspetta la fine. Ritorna l'elenco dei file prodotti (nome, sottocartella).
    Con `scadenza` (un istante di time.time()), se l'orologio del tetto finisce prima, ferma ComfyUI e lancia TempoFinito.
    Se il grafo non finisce in `attesa_max` secondi lancia GrafoBloccato."""
    r = chiedi(f'{base}/prompt', {'prompt': grafo, 'client_id': str(uuid.uuid4())})
    if r.get('node_errors'):
        raise RuntimeError(f"ComfyUI rifiuta il grafo: {json.dumps(r['node_errors'])[:800]}")
    if 'prompt_id' not in r:
        raise RuntimeError(f'ComfyUI non ha dato un prompt_id: {json.dumps(r)[:300]}')
    pid = r['prompt_id']
    t0 = time.time()
    while True:
        storia = chiedi(f'{base}/history/{pid}')
        if pid in storia:
            voce = storia[pid]
            stato = voce.get('status', {})
            if stato.get('status_str') == 'error':
                raise RuntimeError(f'il grafo è fallito: {json.dumps(stato)[:800]}')
            if stato.get('completed', True):
                return [x for uscita in voce.get('outputs', {}).values() for lista in uscita.values() if isinstance(lista, list)
                        for x in lista if isinstance(x, dict) and 'filename' in x]
        if scadenza is not None and time.time() > scadenza:
            ferma_comfy(base)
            raise TempoFinito(f'il tempo concesso dal tetto è finito durante il grafo {pid}')
        if time.time() - t0 > attesa_max:
            ferma_comfy(base)
            raise GrafoBloccato(f'il grafo {pid} non finisce dopo {attesa_max:.0f} s')
        time.sleep(pausa)


def file_uscita(comfy, prodotti, estensioni):
    for p in prodotti:
        if p['filename'].lower().endswith(estensioni):
            return os.path.join(comfy, p.get('type', 'output') if p.get('type') in ('output', 'temp') else 'output', p.get('subfolder', ''), p['filename'])
    raise RuntimeError(f'nessun file {estensioni} fra le uscite: {prodotti}')


def ingrandisci(comfy, ingresso, uscita, conf, scadenza):
    """SeedVR2 fino al lato corto di 1080. Se non parte, ingrandimento semplice con ffmpeg, e lo dice.
    Scrive prima in un file a parte e poi lo rinomina: ingresso e uscita non sono mai lo stesso file (G7).
    Ogni programma riceve il tempo che resta davvero (`scadenza`), non quello di prima (S7). Se ffmpeg fallisce: ErroreScena."""
    def resta():
        r = scadenza - time.time()
        if r <= 0:
            raise TempoFinito('il tempo concesso dal tetto è finito durante l\'ingrandimento')
        return r
    tmp = uscita[:-4] + '.tmp.mp4'
    cli = os.path.join(comfy, 'custom_nodes', 'seedvr2_videoupscaler', 'inference_cli.py')
    if os.path.exists(cli):
        cmd = [sys.executable, cli, ingresso, '--resolution', str(conf['lato_corto']), '--batch_size', str(conf['gruppo']),
               '--dit_model', conf['modello'], '--output', tmp]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, cwd=os.path.dirname(cli), timeout=resta())
        except subprocess.TimeoutExpired:
            raise TempoFinito('il tempo concesso dal tetto è finito durante l\'ingrandimento')
        if r.returncode == 0 and os.path.exists(tmp):
            os.replace(tmp, uscita)
            return 'seedvr2'
        print('SeedVR2 non è riuscito, ripiego su ffmpeg:', (r.stderr or r.stdout)[-600:], flush=True)
    try:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ingresso, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', tmp],
                       check=True, capture_output=True, timeout=resta())
    except subprocess.TimeoutExpired:
        raise TempoFinito('il tempo concesso dal tetto è finito durante l\'ingrandimento (ffmpeg)')
    except subprocess.CalledProcessError as e:
        raise ErroreScena(f'ffmpeg non riesce a ingrandire: {(e.stderr or b"").decode(errors="replace")[-300:]}')
    except OSError as e:
        raise ErroreScena(f'ffmpeg non parte: {e}')
    os.replace(tmp, uscita)
    return 'ffmpeg'


# --- ripartenza: che cosa c'è già e con quale lavoro è stato fatto ----------------------------------------------------
def percorso_clip(uscite, c):
    return os.path.join(uscite, c['scena'], f"v{c['variante']}.mp4")


def clip_da_fare(c, esito, uscite):
    v = esito.d['clip'].get(f"{c['scena']}/v{c['variante']}")
    return not (v and 'errore' not in v and v.get('impronta') == impronta_grafo(c['grafo']) and os.path.exists(percorso_clip(uscite, c)))


def piena_da_fare(c, esito, uscite):
    s = esito.d['scene'].get(c['scena'], {})
    return not (s.get('piena') and 'errore' not in s['piena'])  # prima del giudizio non si sa quale variante vincerà: si conta come da fare


def immagine_da_fare(im, esito, ingresso, uscite):
    v = esito.d['immagini'].get(im['scena'], {})
    if 'errore' in v or v.get('impronta') != impronta_grafo(im['grafo']):
        return True
    return not (os.path.exists(os.path.join(ingresso, im['come'])) or os.path.exists(os.path.join(uscite, im['scena'], 'chiave.png')))


def archivia(uscite, scena, file, esito, motivo):
    """Sposta un file in uscite/<scena>/archivio/<data>/: le clip vecchie non si cancellano."""
    if not os.path.exists(file):
        return
    ts = esito.d.setdefault('_giro', time.strftime('%Y%m%d-%H%M%S'))
    dest = os.path.join(uscite, scena, 'archivio', ts)
    os.makedirs(dest, exist_ok=True)
    nuovo = os.path.join(dest, os.path.basename(file))
    k = 1
    while os.path.exists(nuovo):
        nuovo = os.path.join(dest, f'{k}-{os.path.basename(file)}'); k += 1
    shutil.move(file, nuovo)
    esito.d['archiviate'].append({'scena': scena, 'file': os.path.basename(file), 'in': os.path.relpath(nuovo, uscite), 'motivo': motivo})


RE_CLIP_DI_SCENA = re.compile(r'v\d+(_piena)?\.mp4|vincitrice\.mp4')


def riparti_dalla_scena(L, esito, uscite):
    """Un pezzo già fatto vale solo se è stato fatto con lo stesso lavoro: se l'impronta della scena è cambiata (prompt, semi,
    immagine, secondi, camera) le clip vecchie vanno in archivio e si rifanno (collaudo bis, S1)."""
    for scena, info in L['giudizio']['scene'].items():
        imp = info.get('impronta')
        salvata = esito.d['impronte'].get(scena)
        if salvata != imp:
            d = os.path.join(uscite, scena)
            if os.path.isdir(d):
                for f in sorted(os.listdir(d)):
                    if RE_CLIP_DI_SCENA.fullmatch(f):
                        archivia(uscite, scena, os.path.join(d, f), esito, 'il lavoro è cambiato (impronta diversa)' if salvata else 'fatta senza impronta (un lavoro vecchio)')
            for k in [k for k in esito.d['clip'] if k.startswith(scena + '/')]:
                del esito.d['clip'][k]
            esito.d['scene'].pop(scena, None)
        esito.d['impronte'][scena] = imp


def varianti_riuscite(scena, esito, uscite):
    """Le sole varianti che questo lavoro ha prodotto (e che ci sono ancora), non tutti i v*.mp4 della cartella (S1)."""
    nomi = []
    for chiave, v in esito.d['clip'].items():
        s, _, var = chiave.partition('/')
        if s == scena and 'errore' not in v and RE_VARIANTE.fullmatch(f'{var}.mp4') and os.path.exists(os.path.join(uscite, scena, f'{var}.mp4')):
            nomi.append(f'{var}.mp4')
    return sorted(nomi, key=lambda f: int(RE_VARIANTE.fullmatch(f).group(1)))


def giudica_scena(uscite, scena, info, esito, resta):
    """Vota le varianti riuscite di una scena. Se sono le stesse già votate, tiene tutto com'era (G7). Il giudizio sta
    dentro l'orologio e si misura (S8). Se la vincitrice non cambia si tengono piena e ingrandimento (S10)."""
    import giudice  # qui e non in cima: il guardiano non deve dipendere da OpenCV
    d = os.path.join(uscite, scena)
    varianti = varianti_riuscite(scena, esito, uscite)
    prima = esito.d['scene'].get(scena, {})
    if not varianti:
        esito.d['scene'][scena] = {'stato': 'mancante', 'motivo': 'nessuna variante riuscita'}
        return
    if [v.get('file') for v in prima.get('voti', [])] == varianti:
        return
    voti = []
    for v in varianti:
        if resta() <= 0:
            raise TempoFinito('il tempo concesso dal tetto è finito durante il giudizio')
        t0 = time.time()
        voto = giudice.giudica(os.path.join(d, v), camera=info['camera'], persone=info['persone'],
                               secondi=info.get('secondi'), inizio=info.get('da', 0) or 0)
        esito.tempo('giudizio', time.time() - t0)
        voto['file'] = v
        voti.append(voto)
    migliore = max(voti, key=lambda x: x['voto'])
    nuovo = {'voti': voti, 'vincitrice': migliore['file'], 'vincitrice_veloce': migliore['file'], 'voto': migliore['voto'], 'motivi': migliore['motivi']}
    if prima.get('vincitrice_veloce') == migliore['file']:  # stessa vincitrice: il lavoro già fatto su di lei non si perde (S10)
        for k in ('piena', 'ingrandita', 'ingrandita_da'):
            if k in prima:
                nuovo[k] = prima[k]
        if isinstance(prima.get('piena'), dict) and 'voto' in prima['piena'] and prima.get('vincitrice') != prima.get('vincitrice_veloce'):
            nuovo['vincitrice'], nuovo['voto'], nuovo['motivi'] = prima['vincitrice'], prima['voto'], prima['motivi']
    esito.d['scene'][scena] = nuovo


def finestra_giudicata(s, info):
    """La finestra che il giudice ha guardato davvero per la clip che vince: da dove e quanti secondi (contratto con il montaggio)."""
    voti = list(s.get('voti', [])) + ([s['piena']] if isinstance(s.get('piena'), dict) else [])
    mia = next((v for v in voti if v.get('file') == s.get('vincitrice')), None)
    guardati = ((mia or {}).get('misure') or {}).get('secondi_guardati')
    return {'inizio': info.get('da', 0) or 0, 'secondi': guardati if e_numero(guardati) else None}


def chiudi_scene(L, esito, soglia):
    """Stato, impronta e finestra giudicata di ogni scena, e l'elenco di quello che manca. Vale anche dopo una caduta."""
    for scena, info in L['giudizio']['scene'].items():
        s = esito.d['scene'].get(scena)
        if not s:
            esito.d['scene'][scena] = s = {'stato': 'mancante', 'motivo': 'non giudicata: il lavoro si è fermato prima'}
        elif 'voto' in s:
            s['stato'] = 'buona' if s['voto'] >= soglia else 'da_rifare'
            s['giudicato'] = finestra_giudicata(s, info)
        s['impronta'] = info.get('impronta')
    return [{'scena': k, 'stato': v.get('stato'), 'motivo': v.get('motivo') or '; '.join(v.get('motivi', []))}
            for k, v in esito.d['scene'].items() if v.get('stato') != 'buona' or not v.get('ingrandita')]


# --- il lavoro ---------------------------------------------------------------------------------------------------------
def lavora(a, L, esito, scadenza, cartella, uscite):
    resta = lambda: scadenza - time.time()  # noqa: E731
    soglia = L['giudizio']['soglia']
    ingresso = os.path.join(a.comfy, 'input')
    os.makedirs(ingresso, exist_ok=True)
    stato_errori = {'ultimo': None, 'di_fila': 0}

    def sbagliato(e):
        """Tre errori uguali di fila: ComfyUI non si riprende, si smette invece di pagarli uno per variante (S9)."""
        testo = re.sub(r'[0-9a-f]{8}-[0-9a-f-]{27}|\d+', '#', str(e))[:160]
        stato_errori['di_fila'] = stato_errori['di_fila'] + 1 if testo == stato_errori['ultimo'] else 1
        stato_errori['ultimo'] = testo
        if stato_errori['di_fila'] >= 3:
            raise ComfyBloccata(f'tre errori uguali di fila ({str(e)[:200]}): mi fermo invece di pagarli uno per variante')

    def grafo(voce):
        if resta() <= 0:
            raise TempoFinito('il tempo concesso dal tetto è finito')
        limite = voce.get('attesa_max') or ATTESA_GRAFO_DI_SERIE
        if a.attesa_max is not None:
            limite = min(limite, a.attesa_max)
        return esegui_grafo(a.url, voce['grafo'], min(limite, resta() + 5), a.pausa, scadenza)

    riparti_dalla_scena(L, esito, uscite)
    esito.salva()

    if not a.salta_scarico:
        scarica(modelli_necessari(L, esito, ingresso, uscite), a.comfy, esito, scadenza)

    for i in L.get('ingressi', []):
        shutil.copy(os.path.join(cartella, 'ingressi', os.path.basename(i['come'])), os.path.join(ingresso, i['come']))

    senza_immagine = set()
    for im in L.get('immagini', []):
        salvata = os.path.join(uscite, im['scena'], 'chiave.png')
        if not immagine_da_fare(im, esito, ingresso, uscite):
            if not os.path.exists(os.path.join(ingresso, im['come'])):  # scheda nuova: l'immagine chiave si ricopia, non si rigenera (S10)
                shutil.copy(salvata, os.path.join(ingresso, im['come']))
            continue
        archivia(uscite, im['scena'], salvata, esito, 'immagine chiave rifatta')
        t0 = time.time()
        try:
            prodotti = grafo(im)
            shutil.copy(file_uscita(a.comfy, prodotti, ('.png', '.jpg', '.webp')), os.path.join(ingresso, im['come']))
        except GrafoBloccato as e:
            esito.d['immagini'][im['scena']] = {'errore': str(e)[:500]}
            raise ComfyBloccata(str(e))
        except (RuntimeError, OSError, urllib.error.URLError) as e:  # una scena persa non ferma le altre (G9)
            esito.d['immagini'][im['scena']] = {'errore': str(e)[:500]}
            senza_immagine.add(im['scena'])
            esito.salva()
            print(f"❌ immagine chiave di {im['scena']}: {e}", flush=True)
            sbagliato(e)
            continue
        stato_errori['di_fila'] = 0
        os.makedirs(os.path.join(uscite, im['scena']), exist_ok=True)
        shutil.copy(os.path.join(ingresso, im['come']), salvata)
        esito.d['immagini'][im['scena']] = {'secondi': round(time.time() - t0, 1), 'impronta': impronta_grafo(im['grafo'])}
        esito.tempo('immagini', time.time() - t0)
        esito.salva()

    for c in L.get('clip', []):
        chiave = f"{c['scena']}/v{c['variante']}"
        dest = percorso_clip(uscite, c)
        if not clip_da_fare(c, esito, uscite):
            continue
        if c['scena'] in senza_immagine:
            esito.d['clip'][chiave] = {'seme': c['seme'], 'errore': 'manca l\'immagine chiave'}
            continue
        archivia(uscite, c['scena'], dest, esito, 'clip fatta con un grafo diverso')
        t0 = time.time()
        try:
            prodotti = grafo(c)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            shutil.copy(file_uscita(a.comfy, prodotti, ('.mp4', '.webm', '.mov')), dest)
        except GrafoBloccato as e:
            esito.d['clip'][chiave] = {'seme': c['seme'], 'errore': str(e)[:500]}
            raise ComfyBloccata(str(e))
        except (RuntimeError, OSError, urllib.error.URLError) as e:  # la variante dopo si prova lo stesso (G9)
            esito.d['clip'][chiave] = {'seme': c['seme'], 'errore': str(e)[:500]}
            esito.salva()
            print(f'❌ clip {chiave}: {e}', flush=True)
            sbagliato(e)
            continue
        stato_errori['di_fila'] = 0
        esito.d['clip'][chiave] = {'seme': c['seme'], 'secondi': round(time.time() - t0, 1), 'impronta': impronta_grafo(c['grafo'])}
        esito.tempo('clip', time.time() - t0)
        esito.salva()
        print(f'clip {chiave} in {time.time() - t0:.0f} s', flush=True)

    conf_g = L['giudizio']
    for scena, info in conf_g['scene'].items():
        giudica_scena(uscite, scena, info, esito, resta)
        esito.salva()

    for c in L.get('clip_piene', []):
        s = esito.d['scene'].get(c['scena'], {})
        if s.get('vincitrice_veloce') != f"v{c['variante']}.mp4" or ('piena' in s and 'errore' not in s['piena']):
            continue
        import giudice
        dest = os.path.join(uscite, c['scena'], f"v{c['variante']}_piena.mp4")
        if not os.path.exists(dest):
            t0 = time.time()
            try:
                prodotti = grafo(c)
                shutil.copy(file_uscita(a.comfy, prodotti, ('.mp4', '.webm', '.mov')), dest)
            except GrafoBloccato as e:
                s['piena'] = {'errore': str(e)[:500]}
                raise ComfyBloccata(str(e))
            except (RuntimeError, OSError, urllib.error.URLError) as e:  # si tiene la veloce
                s['piena'] = {'errore': str(e)[:500]}
                esito.salva()
                sbagliato(e)
                continue
            stato_errori['di_fila'] = 0
            esito.tempo('clip_piene', time.time() - t0)
        if resta() <= 0:
            raise TempoFinito('il tempo concesso dal tetto è finito prima del giudizio della clip piena')
        info = conf_g['scene'][c['scena']]
        t0 = time.time()
        voto = giudice.giudica(dest, camera=info['camera'], persone=info['persone'], secondi=info.get('secondi'), inizio=info.get('da', 0) or 0)
        esito.tempo('giudizio', time.time() - t0)
        voto['file'] = os.path.basename(dest)
        s['piena'] = voto
        if voto['voto'] >= s['voto']:
            s['vincitrice'], s['voto'], s['motivi'] = voto['file'], voto['voto'], voto['motivi']
        esito.salva()

    for scena, s in esito.d['scene'].items():
        if 'voto' in s:
            s['stato'] = 'buona' if s['voto'] >= soglia else 'da_rifare'

    # si ingrandiscono solo le scene buone: una scena da rifare non costa altri 5 minuti di scheda (G1). Nella prova corta
    # (lavoro.json con «prova_corta», da genera.mjs prepara --prova-corta) si ingrandisce anche sotto soglia: la prova serve a
    # vedere SeedVR2 girare sulla scheda vera prima del lancio lungo, e lancia.mjs non la accetta senza (collaudo del 5/12, S3)
    prova_corta = L.get('prova_corta') is True
    for scena, s in esito.d['scene'].items():
        finale = os.path.join(uscite, scena, 'vincitrice.mp4')
        if not s.get('vincitrice') or (s.get('stato') != 'buona' and not prova_corta) or (s.get('ingrandita') and s.get('ingrandita_da') == s['vincitrice'] and os.path.exists(finale)):
            continue
        if resta() <= 0:
            raise TempoFinito('il tempo concesso dal tetto è finito prima dell\'ingrandimento')
        t0 = time.time()
        try:
            s['ingrandita'] = ingrandisci(a.comfy, os.path.join(uscite, scena, s['vincitrice']), finale, L['ingrandimento'], scadenza)
        except ErroreScena as e:  # la scena resta «buona, non ingrandita»: lo dice l'esito, la scheda non cade (S7)
            s['ingrandita_errore'] = str(e)[:300]
            print(f'❌ ingrandimento di {scena}: {e}', flush=True)
            esito.salva()
            continue
        s.pop('ingrandita_errore', None)
        s['ingrandita_da'] = s['vincitrice']
        esito.tempo('ingrandimento', time.time() - t0)
        esito.salva()


def e_il_finto(url):
    try:
        return (chiedi(f'{url}/system_stats', timeout=10).get('system') or {}).get('os') == 'finto'
    except Exception:  # noqa: BLE001
        return False


def main(argv=None):
    a = leggi_argomenti(argv)
    if a.guardiano:
        return guardiano(a)
    try:
        L = json.load(open(a.lavoro))
    except (OSError, ValueError) as e:
        print(f'❌ non riesco a leggere {a.lavoro}: {e}', file=sys.stderr)
        return 2
    c, errore = conto(L, a)
    if errore:
        print(f'❌ {errore}', file=sys.stderr)
        return 2
    if a.solo_controlli:
        print(json.dumps(c, allow_nan=False))
        return 0
    cartella = os.path.dirname(os.path.abspath(a.lavoro))
    if a.prova_finta:
        if not e_il_finto(a.url):
            print('❌ --prova-finta vale solo col ComfyUI finto (prova/comfy_finto.py): qui risponde qualcosa d\'altro o niente', file=sys.stderr)
            return 2
    else:
        errore = controlla_guardiano(cartella)
        if errore:
            print(f'❌ {errore}', file=sys.stderr)
            return 2
    for av in c['avvisi']:
        print(f'⚠️  {av}', flush=True)
    minuti = c['minuti']
    uscite = os.path.join(cartella, a.uscite)
    os.makedirs(uscite, exist_ok=True)
    esito = Esito(os.path.join(cartella, 'esito.json'))
    inizio = time.time()
    scadenza = inizio + minuti * 60
    # un giro nuovo non eredita l'esito di quello prima: stato, uscita e minuti ripartono da zero (S5)
    esito.d.pop('_giro', None)
    esito.d.update({'stato': 'in_corso', 'errore': None, 'finito': False, 'completo': False, 'tempo_finito': False, 'incompleto': [], 'uscita': None,
                    'minuti_totali': None, 'minuti_concessi': round(minuti, 1), 'minuti_dal_tetto': None if c['minuti_tetto'] is None else round(c['minuti_tetto'], 1),
                    'prezzo_ora': c['prezzo'], 'tetto': L.get('tetto')})
    esito.salva()
    print(f'⏱️  minuti concessi dal tetto: {minuti:.0f}', flush=True)

    def termina(signum, _frame):
        raise Interrotto(f'segnale {signum}')
    signal.signal(signal.SIGTERM, termina)
    signal.signal(signal.SIGINT, termina)

    try:
        lavora(a, L, esito, scadenza, cartella, uscite)
        esito.d['stato'] = 'concluso'
    except TempoFinito as e:
        print(f'⏱️  {e}: mi fermo e consegno quello che c\'è', flush=True)
        esito.d['stato'], esito.d['tempo_finito'] = 'tempo_finito', True
    except ComfyBloccata as e:
        print(f'❌ ComfyUI bloccata: {e}', flush=True)
        esito.d['stato'], esito.d['errore'] = 'comfy_bloccata', str(e)[:500]
    except (Interrotto, KeyboardInterrupt) as e:
        print(f'❌ interrotta ({e}): fermo anche ComfyUI', flush=True)
        ferma_comfy(a.url)
        esito.d['stato'], esito.d['errore'] = 'interrotta', str(e)[:500] or 'Ctrl-C'
    except Exception as e:  # noqa: BLE001 — qualunque caduta lascia un esito che dice la verità (S5)
        traceback.print_exc()
        ferma_comfy(a.url)
        esito.d['stato'], esito.d['errore'] = 'caduta', f'{type(e).__name__}: {e}'[:500]
    signal.signal(signal.SIGINT, signal.SIG_IGN)  # da qui si scrive soltanto
    incompleto = chiudi_scene(L, esito, L['giudizio']['soglia'])
    esito.d['incompleto'] = incompleto
    esito.d['minuti_totali'] = round((time.time() - inizio) / 60, 1)
    arrivata_in_fondo = esito.d['stato'] in ('concluso', 'tempo_finito')
    esito.d['finito'] = esito.d['stato'] == 'concluso'
    esito.d['completo'] = esito.d['stato'] == 'concluso' and not incompleto
    if esito.d['stato'] in ('comfy_bloccata', 'interrotta', 'caduta'):
        esito.d['uscita'] = USCITA_CADUTA
    else:
        esito.d['uscita'] = 0 if esito.d['completo'] else 1
    esito.d.pop('_giro', None)
    esito.salva()
    print(json.dumps({k: v.get('stato') for k, v in esito.d['scene'].items()}, ensure_ascii=False))
    for x in incompleto:
        print(f"❌ {x['scena']}: {x['stato']}{' (non ingrandita)' if x['stato'] == 'buona' else ''} · {x['motivo']}", flush=True)
    if not arrivata_in_fondo:
        print(f"❌ il lavoro NON è arrivato in fondo: {esito.d['stato']} · {esito.d['errore']}", flush=True)
    print('ℹ️  la scheda NON si spegne da sola alla fine di questo programma: riporta a casa uscite/ ed esito.json, poi spegnila '
          '(vastai destroy instance $CONTAINER_ID --api-key $CONTAINER_API_KEY -y). Il guardiano la distrugge comunque a minuti finiti.', flush=True)
    return esito.d['uscita']


if __name__ == '__main__':
    sys.exit(main())
