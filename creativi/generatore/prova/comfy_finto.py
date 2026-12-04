#!/usr/bin/env python3
"""Un ComfyUI finto, per provare tutta la catena del generatore senza scheda e senza spendere.

Risponde come ComfyUI alle tre chiamate che usa esegui.py (POST /prompt, GET /history/<id>, GET /system_stats),
CONTROLLA i grafi come fa ComfyUI (nodi conosciuti, ingressi obbligatori, collegamenti a uscite che esistono) e al posto
dei modelli produce file finti con ffmpeg: un'immagine a gradiente per Qwen-Image, una clip con una lenta spinta in avanti
sull'immagine di partenza per Wan 2.2.

Per provare il giudice, sbaglia apposta: nelle clip veloci con seme divisibile per 3 fa comparire dal nulla un riquadro
bianco a metà clip (il difetto «cose che appaiono dal nulla» visto da Nicola il 4/12). Le clip piene non sbagliano mai.

NON prova i modelli veri: dice solo che i grafi sono ben fatti e che il resto della catena funziona.
Uso:  python3 comfy_finto.py --comfy /cartella/ComfyUI [--porta 8199]
"""
import argparse, json, os, subprocess, threading, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# Ingressi obbligatori e numero di uscite per ogni nodo usato dal generatore (dal codice dei nodi di ComfyUI).
NODI = {
    'CLIPLoader': (['clip_name', 'type'], 1),
    'CLIPTextEncode': (['text', 'clip'], 1),
    'VAELoader': (['vae_name'], 1),
    'UNETLoader': (['unet_name', 'weight_dtype'], 1),
    'LoraLoaderModelOnly': (['model', 'lora_name', 'strength_model'], 1),
    'ModelSamplingSD3': (['model', 'shift'], 1),
    'ModelSamplingAuraFlow': (['model', 'shift'], 1),
    'LoadImage': (['image'], 2),
    'WanImageToVideo': (['positive', 'negative', 'vae', 'width', 'height', 'length', 'batch_size'], 3),
    'WanFirstLastFrameToVideo': (['positive', 'negative', 'vae', 'width', 'height', 'length', 'batch_size'], 3),
    'KSamplerAdvanced': (['model', 'add_noise', 'noise_seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative',
                          'latent_image', 'start_at_step', 'end_at_step', 'return_with_leftover_noise'], 1),
    'KSampler': (['model', 'seed', 'steps', 'cfg', 'sampler_name', 'scheduler', 'positive', 'negative', 'latent_image', 'denoise'], 1),
    'EmptySD3LatentImage': (['width', 'height', 'batch_size'], 1),
    'VAEDecode': (['samples', 'vae'], 1),
    'RIFE VFI': (['ckpt_name', 'frames', 'clear_cache_after_n_frames', 'multiplier', 'fast_mode', 'ensemble', 'scale_factor'], 1),
    'CreateVideo': (['images', 'fps'], 1),
    'SaveVideo': (['video', 'filename_prefix', 'format', 'codec'], 0),
    'SaveImage': (['images', 'filename_prefix'], 0),
}


def controlla(g):
    errori = {}
    for nid, n in g.items():
        tipo = n.get('class_type')
        if tipo not in NODI:
            errori[nid] = f'nodo sconosciuto {tipo}'
            continue
        obbligatori, _ = NODI[tipo]
        mancano = [k for k in obbligatori if k not in n.get('inputs', {})]
        if mancano:
            errori[nid] = f'{tipo}: mancano {mancano}'
        for k, v in n.get('inputs', {}).items():
            if isinstance(v, list) and len(v) == 2 and isinstance(v[0], str):
                da, uscita = v
                if da not in g:
                    errori[nid] = f'{k}: il nodo {da} non esiste'
                elif uscita >= NODI.get(g[da].get('class_type'), ([], 0))[1]:
                    errori[nid] = f'{k}: il nodo {da} non ha l\'uscita {uscita}'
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
        os.makedirs(os.path.join(comfy, 'input'), exist_ok=True)
        os.makedirs(os.path.join(comfy, 'output'), exist_ok=True)

    def nome(self, prefisso, est):
        sotto, base = os.path.split(prefisso)
        n = self.contatori[prefisso] = self.contatori.get(prefisso, 0) + 1
        os.makedirs(os.path.join(self.comfy, 'output', sotto), exist_ok=True)
        return sotto, f'{base}_{n:05d}_.{est}'

    def esegui(self, pid, g):
        try:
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
                difetto = veloce and ks['inputs']['noise_seed'] % 3 == 0
                filtro = f"scale={w * 2}:{h * 2},zoompan=z='1+0.0008*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={w}x{h}:fps={fps}"
                if difetto:
                    filtro += f",drawbox=enable='gte(t,{n / fps / 2:.2f})':x=iw*0.35:y=ih*0.3:w=iw*0.3:h=ih*0.18:color=white:t=fill"
                sotto, nome = self.nome(salva['inputs']['filename_prefix'], 'mp4')
                ffmpeg('-i', os.path.join(self.comfy, 'input', partenza), '-vf', filtro, '-frames:v', str(n),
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
            if self.path == '/system_stats':
                return self.rispondi(200, {'system': {'os': 'finto', 'comfyui_version': 'finto'}, 'devices': []})
            if self.path.startswith('/history/'):
                pid = self.path.split('/')[-1]
                return self.rispondi(200, {pid: finto.storia[pid]} if pid in finto.storia else {})
            self.rispondi(404, {'error': 'sconosciuto'})

        def do_POST(self):
            if self.path != '/prompt':
                return self.rispondi(404, {'error': 'sconosciuto'})
            dati = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
            g = dati.get('prompt', {})
            errori = controlla(g)
            if errori:
                return self.rispondi(400, {'error': {'type': 'prompt_outputs_failed_validation'}, 'node_errors': errori})
            pid = str(uuid.uuid4())
            threading.Thread(target=finto.esegui, args=(pid, g), daemon=True).start()
            self.rispondi(200, {'prompt_id': pid, 'number': len(finto.storia), 'node_errors': {}})
    return Gestore


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--comfy', required=True)
    a.add_argument('--porta', type=int, default=8199)
    x = a.parse_args()
    s = ThreadingHTTPServer(('127.0.0.1', x.porta), servizio(Finto(x.comfy)))
    print(f'ComfyUI finto su http://127.0.0.1:{x.porta}', flush=True)
    s.serve_forever()
