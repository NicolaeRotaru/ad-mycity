#!/usr/bin/env python3
"""Un ComfyUI finto, per provare tutta la catena del generatore senza scheda e senza spendere.

Risponde come ComfyUI alle tre chiamate che usa esegui.py (POST /prompt, GET /history/<id>, GET /system_stats),
CONTROLLA i grafi come fa ComfyUI (nodi conosciuti, ingressi obbligatori, collegamenti a uscite che esistono) e al posto
dei modelli produce file finti con ffmpeg: un'immagine a gradiente per Qwen-Image, una clip con una lenta spinta in avanti
sull'immagine di partenza per Wan 2.2.

Per provare il giudice, sbaglia apposta: nelle clip veloci con seme divisibile per 3 fa comparire un riquadro bianco
(il difetto «cose che appaiono dal nulla» visto da Nicola il 4/12). Sbaglia in due modi, a turno: di colpo a metà clip,
oppure piano, in dissolvenza in un secondo. Un finto che sbaglia in un modo solo addestra il giudice su quel modo solo
(collaudo del 4/12: tre difetti gravi su otto stavano dove il finto non sbagliava mai). Le clip piene non sbagliano mai.
Per le prove della scheda: --difetto-ogni 1 sbaglia tutte le veloci, --errore-ogni N fa fallire un grafo su N,
--lento S fa durare ogni grafo S secondi.

NON prova i modelli veri: dice solo che i grafi sono ben fatti e che il resto della catena funziona.
Uso:  python3 comfy_finto.py --comfy /cartella/ComfyUI [--porta 8199]
"""
import argparse, json, os, subprocess, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# Per ogni nodo usato dal generatore: gli ingressi obbligatori, i tipi delle uscite, i tipi che i collegamenti devono
# portare e i valori ammessi per le scelte da menu (dal codice dei nodi di ComfyUI e di ComfyUI-Frame-Interpolation alle
# versioni fissate in lib/modelli.mjs). Collaudo del 4/12, G18: prima il finto conosceva 7 ingressi di RIFE su 10, non
# guardava i tipi dei collegamenti né i valori, e un grafo sbagliato poteva passare le prove e fallire sulla scheda pagata.
COND, LAT = 'CONDITIONING', 'LATENT'
NODI = {
    'CLIPLoader': (['clip_name', 'type'], ['CLIP'], {}),
    'CLIPTextEncode': (['text', 'clip'], [COND], {'clip': 'CLIP'}),
    'VAELoader': (['vae_name'], ['VAE'], {}),
    'UNETLoader': (['unet_name', 'weight_dtype'], ['MODEL'], {}),
    'LoraLoaderModelOnly': (['model', 'lora_name', 'strength_model'], ['MODEL'], {'model': 'MODEL'}),
    'ModelSamplingSD3': (['model', 'shift'], ['MODEL'], {'model': 'MODEL'}),
    'ModelSamplingAuraFlow': (['model', 'shift'], ['MODEL'], {'model': 'MODEL'}),
    'LoadImage': (['image'], ['IMAGE', 'MASK'], {}),
    'WanImageToVideo': (['positive', 'negative', 'vae', 'width', 'height', 'length', 'batch_size'], [COND, COND, LAT],
                        {'positive': COND, 'negative': COND, 'vae': 'VAE', 'start_image': 'IMAGE'}),
    'WanFirstLastFrameToVideo': (['positive', 'negative', 'vae', 'width', 'height', 'length', 'batch_size'], [COND, COND, LAT],
                                 {'positive': COND, 'negative': COND, 'vae': 'VAE', 'start_image': 'IMAGE', 'end_image': 'IMAGE'}),
    'KSamplerAdvanced': (['model', 'add_noise', 'noise_seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative',
                          'latent_image', 'start_at_step', 'end_at_step', 'return_with_leftover_noise'], [LAT],
                         {'model': 'MODEL', 'positive': COND, 'negative': COND, 'latent_image': LAT}),
    'KSampler': (['model', 'seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative', 'latent_image', 'denoise'], [LAT],
                 {'model': 'MODEL', 'positive': COND, 'negative': COND, 'latent_image': LAT}),
    'EmptySD3LatentImage': (['width', 'height', 'batch_size'], [LAT], {}),
    'VAEDecode': (['samples', 'vae'], ['IMAGE'], {'samples': LAT, 'vae': 'VAE'}),
    'RIFE VFI': (['ckpt_name', 'frames', 'clear_cache_after_n_frames', 'multiplier', 'fast_mode', 'ensemble', 'scale_factor',
                  'dtype', 'torch_compile', 'batch_size'], ['IMAGE'], {'frames': 'IMAGE'}),
    'CreateVideo': (['images', 'fps'], ['VIDEO'], {'images': 'IMAGE'}),
    'SaveVideo': (['video', 'filename_prefix', 'format', 'codec'], [], {'video': 'VIDEO'}),
    'SaveImage': (['images', 'filename_prefix'], [], {'images': 'IMAGE'}),
}
CAMPIONATORI = {'euler', 'euler_ancestral', 'heun', 'dpm_2', 'dpmpp_2m', 'dpmpp_2m_sde', 'dpmpp_3m_sde', 'lcm', 'ddim', 'uni_pc', 'res_multistep'}
VALORI = {
    ('CLIPLoader', 'type'): {'stable_diffusion', 'stable_cascade', 'sd3', 'stable_audio', 'mochi', 'ltxv', 'pixart', 'cosmos',
                             'lumina2', 'wan', 'hidream', 'chroma', 'ace', 'omnigen2', 'qwen_image', 'hunyuan_image'},
    ('CLIPLoader', 'device'): {'default', 'cpu'},
    ('UNETLoader', 'weight_dtype'): {'default', 'fp8_e4m3fn', 'fp8_e4m3fn_fast', 'fp8_e5m2'},
    ('KSamplerAdvanced', 'sampler_name'): CAMPIONATORI, ('KSampler', 'sampler_name'): CAMPIONATORI,
    ('KSamplerAdvanced', 'scheduler'): {'normal', 'karras', 'exponential', 'sgm_uniform', 'simple', 'ddim_uniform', 'beta'},
    ('KSampler', 'scheduler'): {'normal', 'karras', 'exponential', 'sgm_uniform', 'simple', 'ddim_uniform', 'beta'},
    ('KSamplerAdvanced', 'add_noise'): {'enable', 'disable'},
    ('KSamplerAdvanced', 'return_with_leftover_noise'): {'enable', 'disable'},
    # Quelli che il nodo vero sa caricare al commit 26545cc (CKPT_NAME_VER_DICT). rife426.pth è nell'elenco del nodo, ma il file
    # della release ha anche «teacher», «caltime» e un quinto blocco: load_state_dict fallisce (sesto lancio vero, 5/12 10:38).
    ('RIFE VFI', 'ckpt_name'): {'rife47.pth', 'rife49.pth', 'rife417.pth', 'sudo_rife4_269.662_testV1_scale1.pth'},
    ('RIFE VFI', 'dtype'): {'float32', 'float16'},
    ('SaveVideo', 'format'): {'auto', 'mp4'},
    ('SaveVideo', 'codec'): {'auto', 'h264'},
}


def controlla(g):
    errori = {}
    for nid, n in g.items():
        tipo = n.get('class_type')
        if tipo not in NODI:
            errori[nid] = f'nodo sconosciuto {tipo}'
            continue
        obbligatori, _, tipi_ingresso = NODI[tipo]
        mancano = [k for k in obbligatori if k not in n.get('inputs', {})]
        if mancano:
            errori[nid] = f'{tipo}: mancano {mancano}'
        for k, v in n.get('inputs', {}).items():
            if isinstance(v, list) and len(v) == 2 and isinstance(v[0], str):
                da, uscita = v
                if da not in g:
                    errori[nid] = f'{k}: il nodo {da} non esiste'
                    continue
                uscite = NODI.get(g[da].get('class_type'), ([], [], {}))[1]
                if uscita >= len(uscite):
                    errori[nid] = f'{k}: il nodo {da} non ha l\'uscita {uscita}'
                elif k in tipi_ingresso and uscite[uscita] != tipi_ingresso[k]:
                    errori[nid] = f'{k}: vuole {tipi_ingresso[k]}, il nodo {da} dà {uscite[uscita]}'
                # positivo e negativo dallo stesso nodo Wan: il positivo è l'uscita 0, il negativo la 1
                elif k in ('positive', 'negative') and g[da].get('class_type', '').startswith('Wan') and uscita != (0 if k == 'positive' else 1):
                    errori[nid] = f'{k}: dal nodo {da} va presa l\'uscita {0 if k == "positive" else 1}, non la {uscita}'
            elif (tipo, k) in VALORI and v not in VALORI[(tipo, k)]:
                errori[nid] = f'{tipo}.{k}: «{v}» non è fra i valori ammessi'
    if not any(n.get('class_type') in ('SaveVideo', 'SaveImage') for n in g.values()):
        errori['grafo'] = 'il grafo non salva niente'
    return errori


def trova(g, tipo):
    return next(((k, n) for k, n in g.items() if n['class_type'] == tipo), (None, None))


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', *args], check=True)


class Finto:
    def __init__(self, comfy):
        self.comfy = comfy
        self.storia = {}
        self.contatori = {}
        self.difetto_ogni, self.errore_ogni, self.errore_resto, self.lento, self.interrotti = 3, 0, 0, 0.0, 0
        self.ricevuti = 0
        os.makedirs(os.path.join(comfy, 'input'), exist_ok=True)
        os.makedirs(os.path.join(comfy, 'output'), exist_ok=True)

    def nome(self, prefisso, est):
        sotto, base = os.path.split(prefisso)
        n = self.contatori[prefisso] = self.contatori.get(prefisso, 0) + 1
        os.makedirs(os.path.join(self.comfy, 'output', sotto), exist_ok=True)
        return sotto, f'{base}_{n:05d}_.{est}'

    def esegui(self, pid, g):
        try:
            if self.lento:
                time.sleep(self.lento)
            k_salva, salva = trova(g, 'SaveImage')
            if salva:
                _, lat = trova(g, 'EmptySD3LatentImage')
                _, ks = trova(g, 'KSampler')
                w, h, seme = lat['inputs']['width'], lat['inputs']['height'], ks['inputs']['seed']
                sotto, nome = self.nome(salva['inputs']['filename_prefix'], 'png')
                ffmpeg('-f', 'lavfi', '-i', f'gradients=s={w}x{h}:seed={seme % 100000}:speed=0.00001', '-frames:v', '1',
                       '-vf', 'noise=alls=30:allf=0,drawbox=x=iw*0.1:y=ih*0.55:w=iw*0.8:h=ih*0.2:color=0x7a4a22:t=fill,noise=alls=12:allf=0',
                       os.path.join(self.comfy, 'output', sotto, nome))
            else:
                k_salva, salva = trova(g, 'SaveVideo')
                _, wan = trova(g, 'WanImageToVideo')
                if wan is None:
                    _, wan = trova(g, 'WanFirstLastFrameToVideo')
                _, crea = trova(g, 'CreateVideo')
                _, rife = trova(g, 'RIFE VFI')
                _, ks = trova(g, 'KSamplerAdvanced')
                partenza = g[wan['inputs']['start_image'][0]]['inputs']['image']
                w, h, lung, fps = wan['inputs']['width'], wan['inputs']['height'], wan['inputs']['length'], crea['inputs']['fps']
                molt = rife['inputs']['multiplier'] if rife else 1
                n = (lung - 1) * molt + 1
                veloce = ks['inputs']['steps'] <= 8
                seme = ks['inputs']['noise_seed']
                if veloce and self.errore_ogni and seme % self.errore_ogni == self.errore_resto:
                    raise RuntimeError('CUDA out of memory (finto)')
                difetto = veloce and seme % self.difetto_ogni == 0
                positivo = g[wan['inputs']['positive'][0]]['inputs'].get('text', '')
                if 'static' in positivo:   # camera ferma o dall'alto: niente zoom, solo la luce che sale piano (sennò il giudice N5 la boccia come muro che si sposta)
                    filtro = f"scale={w}:{h},zoompan=z=1:d={n}:s={w}x{h}:fps={fps},eq=brightness='0.05*t/3':eval=frame"
                else:
                    filtro = f"scale={w * 2}:{h * 2},zoompan=z='1+0.0008*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={w}x{h}:fps={fps}"
                sotto, nome = self.nome(salva['inputs']['filename_prefix'], 'mp4')
                ingressi = ['-i', os.path.join(self.comfy, 'input', partenza)]
                if difetto and (seme // self.difetto_ogni) % 2 == 1:
                    # piano: il riquadro si materializza in dissolvenza in un secondo, dal 30% della clip
                    bw, bh, durata = int(w * 0.3) // 2 * 2, int(h * 0.18) // 2 * 2, n / fps
                    ingressi += ['-f', 'lavfi', '-i', f'color=white:s={bw}x{bh}:r={fps}:d={durata + 1:.2f},format=rgba,fade=t=in:st={durata * 0.3:.2f}:d=1:alpha=1']
                    grafo = ['-filter_complex', f'[0]{filtro}[b];[b][1]overlay=x={int(w * 0.35)}:y={int(h * 0.3)}:shortest=1']
                elif difetto:
                    grafo = ['-vf', filtro + f",drawbox=enable='gte(t,{n / fps / 2:.2f})':x=iw*0.35:y=ih*0.3:w=iw*0.3:h=ih*0.18:color=white:t=fill"]
                else:
                    grafo = ['-vf', filtro]
                ffmpeg(*ingressi, *grafo, '-frames:v', str(n),
                       '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', os.path.join(self.comfy, 'output', sotto, nome))
            self.storia[pid] = {'outputs': {k_salva: {'images': [{'filename': nome, 'subfolder': sotto, 'type': 'output'}], 'animated': [not salva['class_type'] == 'SaveImage']}},
                                'status': {'status_str': 'success', 'completed': True, 'messages': []}}
        except Exception as e:  # come ComfyUI: l'errore finisce nella storia, non fa cadere il servizio
            self.storia[pid] = {'outputs': {}, 'status': {'status_str': 'error', 'completed': False, 'messages': [['execution_error', {'exception_message': str(e)}]]}}


def servizio(finto):
    class Gestore(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def rispondi(self, codice, dati):
            corpo = json.dumps(dati).encode()
            self.send_response(codice)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(corpo)))
            self.end_headers()
            self.wfile.write(corpo)

        def do_GET(self):
            if self.path == '/prova':  # solo per le prove: quanti grafi sono arrivati e quante volte è arrivato /interrupt
                return self.rispondi(200, {'interrotti': finto.interrotti, 'ricevuti': finto.ricevuti})
            if self.path == '/system_stats':
                return self.rispondi(200, {'system': {'os': 'finto', 'comfyui_version': 'finto'}, 'devices': []})
            if self.path.startswith('/history/'):
                pid = self.path.split('/')[-1]
                return self.rispondi(200, {pid: finto.storia[pid]} if pid in finto.storia else {})
            self.rispondi(404, {'error': 'sconosciuto'})

        def do_POST(self):
            if self.path == '/interrupt':
                finto.interrotti += 1
                return self.rispondi(200, {})
            if self.path != '/prompt':
                return self.rispondi(404, {'error': 'sconosciuto'})
            dati = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
            g = dati.get('prompt', {})
            errori = controlla(g)
            if errori:
                return self.rispondi(400, {'error': {'type': 'prompt_outputs_failed_validation'}, 'node_errors': errori})
            pid = str(uuid.uuid4())
            finto.ricevuti += 1
            threading.Thread(target=finto.esegui, args=(pid, g), daemon=True).start()
            self.rispondi(200, {'prompt_id': pid, 'number': len(finto.storia), 'node_errors': {}})
    return Gestore


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--comfy', required=True)
    a.add_argument('--porta', type=int, default=8199)
    a.add_argument('--difetto-ogni', type=int, default=3)
    a.add_argument('--errore-ogni', type=int, default=0)
    a.add_argument('--errore-resto', type=int, default=0)
    a.add_argument('--lento', type=float, default=0)
    x = a.parse_args()
    finto = Finto(x.comfy)
    finto.difetto_ogni, finto.errore_ogni, finto.errore_resto, finto.lento = x.difetto_ogni, x.errore_ogni, x.errore_resto, x.lento
    s = ThreadingHTTPServer(('127.0.0.1', x.porta), servizio(finto))
    print(f'ComfyUI finto su http://127.0.0.1:{x.porta}', flush=True)
    s.serve_forever()
