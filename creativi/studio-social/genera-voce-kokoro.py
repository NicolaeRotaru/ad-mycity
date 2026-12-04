#!/usr/bin/env python3
"""Voci dei reel eroe con Kokoro-82M (licenza Apache 2.0, uso commerciale libero), sul processore e gratis.
Nato il 3/12/2026 per i reel di gennaio 2027. Stesso formato di genera-voce.mjs: voci/<id>/<n>.mp3, una frase
per scena, e voci/<id>/durate.json. rendi.mjs li usa senza cambiare niente.
Serve un ambiente Python con kokoro-onnx e soundfile, e i due file del modello (kokoro-v1.0.onnx, voices-v1.0.bin,
dalle release di github.com/thewh1teagle/kokoro-onnx) nella cartella KOKORO_DIR.
Uso: KOKORO_DIR=/percorso/modello <python-con-kokoro> genera-voce-kokoro.py --calendario <cal.json> --da D --a A [--id ID] [--rifai]
Voci: MyCity if_sara, SDG im_nicola (cambiabili con --voce-mycity / --voce-sdg).
"""
import argparse, json, os, re, subprocess, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro

p = argparse.ArgumentParser()
p.add_argument('--calendario', required=True)
p.add_argument('--da'); p.add_argument('--a'); p.add_argument('--id')
p.add_argument('--rifai', action='store_true')
p.add_argument('--voce-mycity', default='if_sara'); p.add_argument('--voce-sdg', default='im_nicola')
p.add_argument('--velocita', type=float, default=1.0)
a = p.parse_args()
QUI = os.path.dirname(os.path.abspath(__file__))
M = os.environ.get('KOKORO_DIR', os.path.join(QUI, 'kokoro'))
k = Kokoro(os.path.join(M, 'kokoro-v1.0.onnx'), os.path.join(M, 'voices-v1.0.bin'))
# solo per la voce: le parole che il modello accentava male (il testo a schermo e i sottotitoli non cambiano)
PRONUNCIA = {r'\bDIAGNOSI\b': 'diagnòsi', r'\bdiagnosi\b': 'diagnòsi'}

def durata(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

voci = json.load(open(a.calendario))
for v in voci:
    if v.get('formato') != 'reel' or not any(s.get('voce') for s in v.get('scene') or []):
        continue
    if a.id and v['id'] != a.id: continue
    if a.da and v['giorno'] < a.da: continue
    if a.a and v['giorno'] > a.a: continue
    cart = os.path.join(QUI, 'voci', v['id'])
    dj = os.path.join(cart, 'durate.json')
    testi = [s.get('voce') or '' for s in v['scene']]
    if os.path.exists(dj) and not a.rifai and json.load(open(dj)).get('testi') == testi:
        print(f'= {v["id"]}: voce già fatta con questi testi'); continue
    os.makedirs(cart, exist_ok=True)
    voce = a.voce_mycity if v['marchio'] == 'mycity' else a.voce_sdg
    durate = []
    for n, t in enumerate(testi):
        f = os.path.join(cart, f'{n}.mp3')
        if not t:
            durate.append(0); continue
        detto = t
        for r, s in PRONUNCIA.items(): detto = re.sub(r, s, detto)
        audio, sr = k.create(detto, voice=voce, speed=a.velocita, lang='it')
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as w:
            sf.write(w.name, audio, sr)
        # toglie il silenzio in testa e in coda, poi mp3 a 44,1 kHz come le voci di ElevenLabs
        subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', w.name, '-af',
                        'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.08',
                        '-ar', '44100', '-ac', '1', '-b:a', '128k', f], check=True)
        os.unlink(w.name)
        d = durata(f)
        if d <= 0: raise SystemExit(f'{v["id"]} scena {n + 1}: voce vuota')
        durate.append(round(d, 3))
    json.dump({'modello': f'kokoro-82m-v1.0 (Apache 2.0) · {voce}', 'durate': durate, 'testi': testi}, open(dj, 'w'), ensure_ascii=False, indent=1)
    tot = sum(x + 0.3 for x in durate if x) + sum(max(1.6, float(s.get('durata') or 2.5)) for s, x in zip(v['scene'], durate) if not x)
    print(f'✓ {v["id"]}: {sum(1 for x in durate if x)} frasi, {sum(durate):.1f} s di voce, reel circa {tot:.1f} s')
