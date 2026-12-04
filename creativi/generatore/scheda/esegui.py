#!/usr/bin/env python3
"""Esegue un lavoro del generatore sulla scheda: scarica i modelli, genera le immagini chiave e le varianti delle clip
con ComfyUI, le giudica, rifà a passi pieni le scene eroe e ingrandisce le vincitrici a 1080×1920.

Uso (sulla scheda, dopo avvia.sh, dalla cartella del lavoro):
    python3 esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI [--url http://127.0.0.1:8188] [--max-minuti 90]

Scrive uscite/<scena>/v<n>.mp4, uscite/<scena>/vincitrice.mp4 ed esito.json, aggiornato dopo ogni passo:
se il programma si ferma, si riparte da dove era (i pezzi già fatti non si rifanno).
Non usa chiavi: i modelli sono pubblici. Nessun pezzo si cancella: le varianti scartate restano accanto alla vincitrice.
"""
import argparse, json, os, shutil, subprocess, sys, time, urllib.request, urllib.error, uuid

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(QUI, '..', 'giudice'))
sys.path.insert(0, QUI)
import giudice  # noqa: E402


def leggi_argomenti():
    a = argparse.ArgumentParser()
    a.add_argument('--lavoro', default='lavoro.json')
    a.add_argument('--comfy', default='/workspace/ComfyUI')
    a.add_argument('--url', default='http://127.0.0.1:8188')
    a.add_argument('--uscite', default='uscite')
    a.add_argument('--max-minuti', type=float, default=90)
    a.add_argument('--salta-scarico', action='store_true')
    a.add_argument('--attesa-max', type=float, default=1800, help='secondi massimi per un singolo grafo')
    a.add_argument('--pausa', type=float, default=2.0, help='secondi fra una domanda e l\'altra a ComfyUI')
    return a.parse_args()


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


def esegui_grafo(base, grafo, attesa_max, pausa=2.0):
    """Manda un grafo a ComfyUI e aspetta la fine. Ritorna l'elenco dei file prodotti (nome, sottocartella)."""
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
        if time.time() - t0 > attesa_max:
            raise RuntimeError(f'il grafo {pid} non finisce dopo {attesa_max:.0f} s')
        time.sleep(pausa)


def file_uscita(comfy, prodotti, estensioni):
    for p in prodotti:
        if p['filename'].lower().endswith(estensioni):
            return os.path.join(comfy, p.get('type', 'output') if p.get('type') in ('output', 'temp') else 'output', p.get('subfolder', ''), p['filename'])
    raise RuntimeError(f'nessun file {estensioni} fra le uscite: {prodotti}')


def ingrandisci(comfy, ingresso, uscita, conf):
    """SeedVR2 fino al lato corto di 1080. Se non parte, ingrandimento semplice con ffmpeg, e lo dice."""
    cli = os.path.join(comfy, 'custom_nodes', 'seedvr2_videoupscaler', 'inference_cli.py')
    if os.path.exists(cli):
        cmd = [sys.executable, cli, ingresso, '--resolution', str(conf['lato_corto']), '--batch_size', str(conf['gruppo']),
               '--dit_model', conf['modello'], '--output', uscita]
        r = subprocess.run(cmd, capture_output=True, text=True, cwd=os.path.dirname(cli))
        if r.returncode == 0 and os.path.exists(uscita):
            return 'seedvr2'
        print('SeedVR2 non è riuscito, ripiego su ffmpeg:', (r.stderr or r.stdout)[-600:], flush=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', ingresso, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', uscita], check=True)
    return 'ffmpeg'


def main():
    a = leggi_argomenti()
    L = json.load(open(a.lavoro))
    cartella = os.path.dirname(os.path.abspath(a.lavoro))
    uscite = os.path.join(cartella, a.uscite)
    os.makedirs(uscite, exist_ok=True)
    esito = Esito(os.path.join(cartella, 'esito.json'))
    inizio = time.time()
    tempo_finito = lambda: (time.time() - inizio) / 60 > a.max_minuti  # noqa: E731

    if not a.salta_scarico:
        scarica(L['modelli']['fissi'], a.comfy, esito)

    ingresso = os.path.join(a.comfy, 'input')
    os.makedirs(ingresso, exist_ok=True)
    for i in L.get('ingressi', []):
        shutil.copy(os.path.join(cartella, 'ingressi', os.path.basename(i['come'])), os.path.join(ingresso, i['come']))

    for im in L.get('immagini', []):
        if os.path.exists(os.path.join(ingresso, im['come'])) and im['scena'] in esito.d['immagini']:
            continue
        t0 = time.time()
        prodotti = esegui_grafo(a.url, im['grafo'], a.attesa_max, a.pausa)
        shutil.copy(file_uscita(a.comfy, prodotti, ('.png', '.jpg', '.webp')), os.path.join(ingresso, im['come']))
        os.makedirs(os.path.join(uscite, im['scena']), exist_ok=True)
        shutil.copy(os.path.join(ingresso, im['come']), os.path.join(uscite, im['scena'], 'chiave.png'))
        esito.d['immagini'][im['scena']] = {'secondi': round(time.time() - t0, 1)}
        esito.tempo('immagini', time.time() - t0)
        esito.salva()

    for c in L.get('clip', []):
        chiave = f"{c['scena']}/v{c['variante']}"
        dest = os.path.join(uscite, c['scena'], f"v{c['variante']}.mp4")
        if chiave in esito.d['clip'] and os.path.exists(dest):
            continue
        if tempo_finito():
            print('tempo massimo raggiunto: mi fermo e consegno quello che c\'è', flush=True)
            break
        t0 = time.time()
        prodotti = esegui_grafo(a.url, c['grafo'], a.attesa_max, a.pausa)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.copy(file_uscita(a.comfy, prodotti, ('.mp4', '.webm', '.mov')), dest)
        esito.d['clip'][chiave] = {'seme': c['seme'], 'secondi': round(time.time() - t0, 1)}
        esito.tempo('clip', time.time() - t0)
        esito.salva()
        print(f'clip {chiave} in {time.time() - t0:.0f} s', flush=True)

    conf_g = L['giudizio']
    for scena, info in conf_g['scene'].items():
        varianti = sorted(f for f in os.listdir(os.path.join(uscite, scena)) if f.startswith('v') and f.endswith('.mp4') and '_' not in f) if os.path.isdir(os.path.join(uscite, scena)) else []
        if not varianti:
            esito.d['scene'][scena] = {'stato': 'mancante'}
            continue
        voti = [giudice.giudica(os.path.join(uscite, scena, v), camera=info['camera'], persone=info['persone']) for v in varianti]
        for v, voto in zip(varianti, voti):
            voto['file'] = v
        migliore = max(voti, key=lambda x: x['voto'])
        esito.d['scene'][scena] = {'voti': voti, 'vincitrice': migliore['file'], 'voto': migliore['voto'],
                                   'stato': 'buona' if migliore['voto'] >= conf_g['soglia'] else 'da_rifare'}
        esito.salva()

    for c in L.get('clip_piene', []):
        s = esito.d['scene'].get(c['scena'], {})
        if not s.get('vincitrice') or s['vincitrice'] != f"v{c['variante']}.mp4" or tempo_finito():
            continue
        dest = os.path.join(uscite, c['scena'], f"v{c['variante']}_piena.mp4")
        if not os.path.exists(dest):
            t0 = time.time()
            prodotti = esegui_grafo(a.url, c['grafo'], a.attesa_max, a.pausa)
            shutil.copy(file_uscita(a.comfy, prodotti, ('.mp4', '.webm', '.mov')), dest)
            esito.tempo('clip_piene', time.time() - t0)
        info = conf_g['scene'][c['scena']]
        voto = giudice.giudica(dest, camera=info['camera'], persone=info['persone'])
        voto['file'] = os.path.basename(dest)
        s['piena'] = voto
        if voto['voto'] >= s['voto']:
            s['vincitrice'], s['voto'] = voto['file'], voto['voto']
            s['stato'] = 'buona' if voto['voto'] >= conf_g['soglia'] else 'da_rifare'
        esito.salva()

    for scena, s in esito.d['scene'].items():
        if not s.get('vincitrice') or s.get('ingrandita'):
            continue
        t0 = time.time()
        s['ingrandita'] = ingrandisci(a.comfy, os.path.join(uscite, scena, s['vincitrice']), os.path.join(uscite, scena, 'vincitrice.mp4'), L['ingrandimento'])
        esito.tempo('ingrandimento', time.time() - t0)
        esito.salva()

    esito.d['minuti_totali'] = round((time.time() - inizio) / 60, 1)
    esito.d['finito'] = True
    esito.salva()
    print(json.dumps({k: v.get('stato') for k, v in esito.d['scene'].items()}, ensure_ascii=False))


if __name__ == '__main__':
    main()
