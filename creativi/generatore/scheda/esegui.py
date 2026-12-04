#!/usr/bin/env python3
"""Esegue un lavoro del generatore sulla scheda: scarica i modelli, genera le immagini chiave e le varianti delle clip
con ComfyUI, le giudica, rifà a passi pieni le scene eroe e ingrandisce le vincitrici a 1080×1920.

Uso (sulla scheda, dopo avvia.sh, dalla cartella del lavoro):
    python3 esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora <dollari all'ora della scheda>

Il tetto firmato sta in lavoro.json: senza tetto, o con un preventivo sopra il tetto, non parte niente (uscita 2).
L'orologio si ricava dal tetto e dal prezzo vero della scheda: quando i minuti finiscono si ferma, anche a metà
di un grafo, e lo dice (collaudo del 4/12, G5).
Scrive uscite/<scena>/v<n>.mp4, uscite/<scena>/vincitrice.mp4 ed esito.json, aggiornato dopo ogni passo:
se il programma si ferma, si riparte da dove era (i pezzi già fatti non si rifanno, le scene già giudicate con le
stesse varianti non si rigiudicano, le vincitrici già ingrandite non si ingrandiscono di nuovo).
Uscita: 0 tutte le scene buone e ingrandite; 1 qualche scena da rifare, mancante o non finita; 2 uso sbagliato o tetto.
Non usa chiavi: i modelli sono pubblici. Nessun pezzo si cancella: le varianti scartate restano accanto alla vincitrice.
"""
import argparse, json, math, os, re, shutil, subprocess, sys, time, urllib.request, urllib.error, uuid

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'giudice'))
sys.path.insert(0, QUI)
import giudice  # noqa: E402

RE_VARIANTE = re.compile(r'v(\d+)\.mp4')  # solo le varianti: non la piena, non la vincitrice ingrandita (G7)


class TempoFinito(Exception):
    """I minuti concessi dal tetto sono finiti."""


def leggi_argomenti():
    a = argparse.ArgumentParser()
    a.add_argument('--lavoro', default='lavoro.json')
    a.add_argument('--comfy', default='/workspace/ComfyUI')
    a.add_argument('--url', default='http://127.0.0.1:8188')
    a.add_argument('--uscite', default='uscite')
    a.add_argument('--prezzo-ora', type=float, default=None, help='dollari all\'ora della scheda noleggiata (se manca: quello del preventivo)')
    a.add_argument('--max-minuti', type=float, default=None, help='un freno più stretto di quello che dà il tetto')
    a.add_argument('--salta-scarico', action='store_true')
    a.add_argument('--prova-finta', action='store_true', help='solo per la prova finta col ComfyUI finto: niente tetto, niente scarico')
    a.add_argument('--attesa-max', type=float, default=1800, help='secondi massimi per un singolo grafo')
    a.add_argument('--pausa', type=float, default=2.0, help='secondi fra una domanda e l\'altra a ComfyUI')
    return a.parse_args()


def minuti_concessi(L, a):
    """Dal tetto e dal prezzo della scheda ai minuti di esegui.py. Ritorna (minuti, errore). Come lib/conto.mjs."""
    if a.prova_finta:
        if not a.salta_scarico:
            return None, '--prova-finta vale solo con --salta-scarico: senza tetto non si scarica e non si genera niente di vero'
        return (a.max_minuti if a.max_minuti else 90.0), None
    tetto, prev = L.get('tetto'), L.get('preventivo') or {}
    if not isinstance(tetto, (int, float)) or isinstance(tetto, bool) or not math.isfinite(tetto) or tetto <= 0:
        return None, 'lavoro.json non ha un tetto firmato: nessuna scheda lavora senza un tetto di spesa scritto (prepara il lavoro con --tetto)'
    if not isinstance(prev.get('totale'), (int, float)) or prev['totale'] > tetto:
        return None, f"il preventivo ({prev.get('totale')} $) supera il tetto ({tetto} $)"
    prezzo = a.prezzo_ora if a.prezzo_ora else (L.get('scheda') or {}).get('prezzoOra')
    if not isinstance(prezzo, (int, float)) or prezzo <= 0:
        return None, 'manca il prezzo all\'ora della scheda (--prezzo-ora)'
    orologio = L.get('orologio') or {}
    fuori = (orologio.get('preparazione_s', 600) + orologio.get('chiusura_s', 300)) / 60
    minuti = (tetto - prev.get('costoTraffico', 0)) / prezzo * 60 - fuori
    if a.max_minuti:
        minuti = min(minuti, a.max_minuti)
    if minuti <= 0:
        return None, f'con questo tetto ({tetto} $) e questo prezzo ({prezzo} $/ora) non resta tempo per lavorare'
    return minuti, None


class Esito:
    def __init__(self, percorso):
        self.percorso = percorso
        self.d = json.load(open(percorso)) if os.path.exists(percorso) else {'passi': {}, 'clip': {}, 'scene': {}, 'immagini': {}, 'gb_scaricati': 0, 'secondi': {}}

    def salva(self):
        tmp = self.percorso + '.tmp'
        json.dump(self.d, open(tmp, 'w'), indent=2, ensure_ascii=False)
        os.replace(tmp, self.percorso)

    def tempo(self, chiave, secondi):
        self.d['secondi'][chiave] = round(self.d['secondi'].get(chiave, 0) + secondi, 1)


def scarica(modelli, comfy, esito):
    for m in modelli:
        dest = os.path.join(comfy, 'models', m['cartella'], m['file'])
        atteso = m['gb'] * 1e9
        if os.path.exists(dest) and os.path.getsize(dest) > atteso * 0.97:
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        t0 = time.time()
        parz = dest + '.part'
        richiesta = urllib.request.Request(m['url'], headers={'User-Agent': 'generatore-video'})
        with urllib.request.urlopen(richiesta, timeout=60) as r, open(parz, 'wb') as f:
            shutil.copyfileobj(r, f, 16 * 1024 * 1024)
        os.replace(parz, dest)
        dimensione = os.path.getsize(dest)
        if dimensione < atteso * 0.97:
            raise RuntimeError(f"{m['file']}: scaricati {dimensione / 1e9:.2f} GB, attesi {m['gb']} GB")
        esito.d['gb_scaricati'] = round(esito.d['gb_scaricati'] + dimensione / 1e9, 2)
        esito.tempo('scarico', time.time() - t0)
        esito.salva()
        print(f"scaricato {m['file']} ({dimensione / 1e9:.2f} GB) in {time.time() - t0:.0f} s", flush=True)


def chiedi(url, dati=None):
    corpo = json.dumps(dati).encode() if dati is not None else None
    req = urllib.request.Request(url, data=corpo, headers={'Content-Type': 'application/json'} if corpo else {})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'{url}: {e.code} {e.read().decode(errors="replace")[:800]}')


def esegui_grafo(base, grafo, attesa_max, pausa=2.0, scadenza=None):
    """Manda un grafo a ComfyUI e aspetta la fine. Ritorna l'elenco dei file prodotti (nome, sottocartella).
    Con `scadenza` (un istante di time.time()), se l'orologio del tetto finisce prima, ferma ComfyUI e lancia TempoFinito."""
    r = chiedi(f'{base}/prompt', {'prompt': grafo, 'client_id': str(uuid.uuid4())})
    if r.get('node_errors'):
        raise RuntimeError(f"ComfyUI rifiuta il grafo: {json.dumps(r['node_errors'])[:800]}")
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
            try:
                chiedi(f'{base}/interrupt', {})
            except Exception:  # noqa: BLE001 — fermarlo è un di più: la scheda si spegne comunque
                pass
            raise TempoFinito(f'il tempo concesso dal tetto è finito durante il grafo {pid}')
        if time.time() - t0 > attesa_max:
            raise RuntimeError(f'il grafo {pid} non finisce dopo {attesa_max:.0f} s')
        time.sleep(pausa)


def file_uscita(comfy, prodotti, estensioni):
    for p in prodotti:
        if p['filename'].lower().endswith(estensioni):
            return os.path.join(comfy, p.get('type', 'output') if p.get('type') in ('output', 'temp') else 'output', p.get('subfolder', ''), p['filename'])
    raise RuntimeError(f'nessun file {estensioni} fra le uscite: {prodotti}')


def ingrandisci(comfy, ingresso, uscita, conf, secondi_max=None):
    """SeedVR2 fino al lato corto di 1080. Se non parte, ingrandimento semplice con ffmpeg, e lo dice.
    Scrive prima in un file a parte e poi lo rinomina: ingresso e uscita non sono mai lo stesso file (G7)."""
    tmp = uscita[:-4] + '.tmp.mp4'
    cli = os.path.join(comfy, 'custom_nodes', 'seedvr2_videoupscaler', 'inference_cli.py')
    if os.path.exists(cli):
        cmd = [sys.executable, cli, ingresso, '--resolution', str(conf['lato_corto']), '--batch_size', str(conf['gruppo']),
               '--dit_model', conf['modello'], '--output', tmp]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, cwd=os.path.dirname(cli), timeout=secondi_max)
        except subprocess.TimeoutExpired:
            raise TempoFinito('il tempo concesso dal tetto è finito durante l\'ingrandimento')
        if r.returncode == 0 and os.path.exists(tmp):
            os.replace(tmp, uscita)
            return 'seedvr2'
        print('SeedVR2 non è riuscito, ripiego su ffmpeg:', (r.stderr or r.stdout)[-600:], flush=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ingresso, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', tmp],
                   check=True, timeout=secondi_max)
    os.replace(tmp, uscita)
    return 'ffmpeg'


def giudica_scena(uscite, scena, info, esito):
    """Vota le varianti riuscite di una scena. Se sono le stesse già votate, tiene tutto com'era (G7)."""
    d = os.path.join(uscite, scena)
    varianti = sorted((f for f in os.listdir(d) if RE_VARIANTE.fullmatch(f)), key=lambda f: int(RE_VARIANTE.fullmatch(f).group(1))) if os.path.isdir(d) else []
    prima = esito.d['scene'].get(scena, {})
    if not varianti:
        esito.d['scene'][scena] = {'stato': 'mancante', 'motivo': 'nessuna variante riuscita'}
        return
    if [v.get('file') for v in prima.get('voti', [])] == varianti:
        return
    voti = []
    for v in varianti:
        voto = giudice.giudica(os.path.join(d, v), camera=info['camera'], persone=info['persone'],
                               secondi=info.get('secondi'), inizio=info.get('da', 0) or 0)
        voto['file'] = v
        voti.append(voto)
    migliore = max(voti, key=lambda x: x['voto'])
    esito.d['scene'][scena] = {'voti': voti, 'vincitrice': migliore['file'], 'vincitrice_veloce': migliore['file'],
                               'voto': migliore['voto'], 'motivi': migliore['motivi']}


def main():
    a = leggi_argomenti()
    L = json.load(open(a.lavoro))
    minuti, errore = minuti_concessi(L, a)
    if errore:
        print(f'❌ {errore}', file=sys.stderr)
        sys.exit(2)
    cartella = os.path.dirname(os.path.abspath(a.lavoro))
    uscite = os.path.join(cartella, a.uscite)
    os.makedirs(uscite, exist_ok=True)
    esito = Esito(os.path.join(cartella, 'esito.json'))
    inizio = time.time()
    scadenza = inizio + minuti * 60
    resta = lambda: scadenza - time.time()  # noqa: E731
    esito.d.update({'finito': False, 'tempo_finito': False, 'incompleto': [], 'minuti_concessi': round(minuti, 1), 'tetto': L.get('tetto')})
    esito.salva()
    print(f'⏱️  minuti concessi dal tetto: {minuti:.0f}', flush=True)
    soglia = L['giudizio']['soglia']

    def grafo(g):
        if resta() <= 0:
            raise TempoFinito('il tempo concesso dal tetto è finito')
        return esegui_grafo(a.url, g, min(a.attesa_max, resta() + 5), a.pausa, scadenza)

    try:
        if not a.salta_scarico:
            scarica(L['modelli']['fissi'], a.comfy, esito)

        ingresso = os.path.join(a.comfy, 'input')
        os.makedirs(ingresso, exist_ok=True)
        for i in L.get('ingressi', []):
            shutil.copy(os.path.join(cartella, 'ingressi', os.path.basename(i['come'])), os.path.join(ingresso, i['come']))

        senza_immagine = set()
        for im in L.get('immagini', []):
            if os.path.exists(os.path.join(ingresso, im['come'])) and im['scena'] in esito.d['immagini'] and 'errore' not in esito.d['immagini'][im['scena']]:
                continue
            t0 = time.time()
            try:
                prodotti = grafo(im['grafo'])
                shutil.copy(file_uscita(a.comfy, prodotti, ('.png', '.jpg', '.webp')), os.path.join(ingresso, im['come']))
            except (RuntimeError, OSError, urllib.error.URLError) as e:  # una scena persa non ferma le altre (G9)
                esito.d['immagini'][im['scena']] = {'errore': str(e)[:500]}
                senza_immagine.add(im['scena'])
                esito.salva()
                print(f"❌ immagine chiave di {im['scena']}: {e}", flush=True)
                continue
            os.makedirs(os.path.join(uscite, im['scena']), exist_ok=True)
            shutil.copy(os.path.join(ingresso, im['come']), os.path.join(uscite, im['scena'], 'chiave.png'))
            esito.d['immagini'][im['scena']] = {'secondi': round(time.time() - t0, 1)}
            esito.tempo('immagini', time.time() - t0)
            esito.salva()

        for c in L.get('clip', []):
            chiave = f"{c['scena']}/v{c['variante']}"
            dest = os.path.join(uscite, c['scena'], f"v{c['variante']}.mp4")
            if chiave in esito.d['clip'] and 'errore' not in esito.d['clip'][chiave] and os.path.exists(dest):
                continue
            if c['scena'] in senza_immagine:
                esito.d['clip'][chiave] = {'seme': c['seme'], 'errore': 'manca l\'immagine chiave'}
                continue
            t0 = time.time()
            try:
                prodotti = grafo(c['grafo'])
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                shutil.copy(file_uscita(a.comfy, prodotti, ('.mp4', '.webm', '.mov')), dest)
            except (RuntimeError, OSError, urllib.error.URLError) as e:  # la variante dopo si prova lo stesso (G9)
                esito.d['clip'][chiave] = {'seme': c['seme'], 'errore': str(e)[:500]}
                esito.salva()
                print(f'❌ clip {chiave}: {e}', flush=True)
                continue
            esito.d['clip'][chiave] = {'seme': c['seme'], 'secondi': round(time.time() - t0, 1)}
            esito.tempo('clip', time.time() - t0)
            esito.salva()
            print(f'clip {chiave} in {time.time() - t0:.0f} s', flush=True)

        conf_g = L['giudizio']
        for scena, info in conf_g['scene'].items():
            giudica_scena(uscite, scena, info, esito)
            esito.salva()

        for c in L.get('clip_piene', []):
            s = esito.d['scene'].get(c['scena'], {})
            if s.get('vincitrice_veloce') != f"v{c['variante']}.mp4" or ('piena' in s and 'errore' not in s['piena']):
                continue
            dest = os.path.join(uscite, c['scena'], f"v{c['variante']}_piena.mp4")
            if not os.path.exists(dest):
                t0 = time.time()
                try:
                    prodotti = grafo(c['grafo'])
                    shutil.copy(file_uscita(a.comfy, prodotti, ('.mp4', '.webm', '.mov')), dest)
                except (RuntimeError, OSError, urllib.error.URLError) as e:  # si tiene la veloce
                    s['piena'] = {'errore': str(e)[:500]}
                    esito.salva()
                    continue
                esito.tempo('clip_piene', time.time() - t0)
            info = conf_g['scene'][c['scena']]
            voto = giudice.giudica(dest, camera=info['camera'], persone=info['persone'], secondi=info.get('secondi'), inizio=info.get('da', 0) or 0)
            voto['file'] = os.path.basename(dest)
            s['piena'] = voto
            if voto['voto'] >= s['voto']:
                s['vincitrice'], s['voto'], s['motivi'] = voto['file'], voto['voto'], voto['motivi']
            esito.salva()

        for scena, s in esito.d['scene'].items():
            if 'voto' in s:
                s['stato'] = 'buona' if s['voto'] >= soglia else 'da_rifare'

        # si ingrandiscono solo le scene buone: una scena da rifare non costa altri 5 minuti di scheda (G1)
        for scena, s in esito.d['scene'].items():
            finale = os.path.join(uscite, scena, 'vincitrice.mp4')
            if s.get('stato') != 'buona' or (s.get('ingrandita') and s.get('ingrandita_da') == s['vincitrice'] and os.path.exists(finale)):
                continue
            if resta() <= 0:
                raise TempoFinito('il tempo concesso dal tetto è finito prima dell\'ingrandimento')
            t0 = time.time()
            s['ingrandita'] = ingrandisci(a.comfy, os.path.join(uscite, scena, s['vincitrice']), finale, L['ingrandimento'], max(1, resta()))
            s['ingrandita_da'] = s['vincitrice']
            esito.tempo('ingrandimento', time.time() - t0)
            esito.salva()
    except TempoFinito as e:
        print(f'⏱️  {e}: mi fermo e consegno quello che c\'è', flush=True)
        esito.d['tempo_finito'] = True

    for scena in L['giudizio']['scene']:
        s = esito.d['scene'].get(scena)
        if not s:
            esito.d['scene'][scena] = s = {'stato': 'mancante', 'motivo': 'non giudicata: il tempo è finito prima'}
        elif 'voto' in s and 'stato' not in s:
            s['stato'] = 'buona' if s['voto'] >= soglia else 'da_rifare'
    incompleto = [{'scena': k, 'stato': v.get('stato'), 'motivo': v.get('motivo') or '; '.join(v.get('motivi', []))}
                  for k, v in esito.d['scene'].items() if v.get('stato') != 'buona' or not v.get('ingrandita')]
    esito.d['incompleto'] = incompleto
    esito.d['minuti_totali'] = round((time.time() - inizio) / 60, 1)
    esito.d['finito'] = not esito.d['tempo_finito']
    esito.d['uscita'] = 0 if not incompleto else 1
    esito.salva()
    print(json.dumps({k: v.get('stato') for k, v in esito.d['scene'].items()}, ensure_ascii=False))
    for x in incompleto:
        print(f"❌ {x['scena']}: {x['stato']}{' (non ingrandita)' if x['stato'] == 'buona' else ''} · {x['motivo']}", flush=True)
    sys.exit(esito.d['uscita'])


if __name__ == '__main__':
    main()
